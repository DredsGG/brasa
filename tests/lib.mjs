// Base dos testes E2E da Brasa: Chromium do Playwright com a extensão carregada, perfil NOVO e temporário (nunca o do André).
import './env.mjs';
import { chromium } from 'playwright';
import path from 'path';
import os from 'os';
import fs from 'fs';
import net from 'net';
import { fileURLToPath } from 'url';

export const DIR = path.dirname(fileURLToPath(import.meta.url));
// a extensão: ../instalada no PC do André, ../extension no repo do GitHub
export const EXT = path.resolve(process.env.BRASA_EXT || path.join(DIR, '..', fs.existsSync(path.join(DIR, '..', 'instalada')) ? 'instalada' : 'extension'));
export const VER = JSON.parse(fs.readFileSync(path.join(EXT, 'manifest.json'), 'utf8')).version;
export const SHOT = path.join(DIR, 'shots'); fs.mkdirSync(SHOT, { recursive: true });
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// o guia abre sozinho na instalação; num PC carregado pode passar de 5 s
export const esperarGuia = (ctx) => until(() => ctx.pages().find((p) => p.url().includes('COMO-INSTALAR')) || null, 25000);

let falhas = 0, total = 0;
export function check(name, cond, info) {
  total++; if (!cond) falhas++;
  console.log((cond ? '✔' : '✘') + ' ' + name + (info !== undefined ? '  ' + JSON.stringify(info) : ''));
  return !!cond;
}
export function fim() {
  console.log(`\n${total - falhas}/${total} checagens · ${falhas ? 'FALHOU' : 'TUDO PASSOU'}`);
  process.exitCode = falhas ? 1 : 0;
}
export const until = async (fn, ms = 15000, step = 150) => { const end = Date.now() + ms; while (Date.now() < end) { let v; try { v = await fn(); } catch (_) { v = null; } if (v) return v; await wait(step); } return null; };

// BRASA_NAV=edge|brave roda os mesmos testes no navegador instalado (perfil novo também)
const NAVS = {
  edge: [path.join(process.env['ProgramFiles(x86)'] || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe'), path.join(process.env.ProgramFiles || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe')],
  brave: [path.join(process.env.ProgramFiles || '', 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'), path.join(process.env.LOCALAPPDATA || '', 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe')],
};
export const NAV = process.env.BRASA_NAV || 'chromium';
// REGRA 13: o perfil temporário some ao fechar e, se o teste cair, na saída do processo (inclusive Ctrl+C/SIGTERM).
const perfis = new Set();
const apagarPerfis = () => { for (const d of perfis) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 3 }); } catch (_) {} } perfis.clear(); };
export const apagarNoFim = (d) => { perfis.add(d); return d; }; // pasta temporária de outro teste: também some, mesmo com falha
process.on('exit', apagarPerfis);
for (const sg of ['SIGINT', 'SIGTERM']) process.on(sg, () => { apagarPerfis(); process.exit(130); });
// perfil: pasta de perfil já existente (reabrir o MESMO perfil, ex.: rollback); quem passa apaga (apagarNoFim). antes(ctx): roda logo após abrir, ANTES de esperar o service worker (para ouvir o console desde a subida).
// REGRA 13: com DREDS_TESTE=1 (runner do PC do André) nenhuma notificação do sistema pode aparecer. A extensão chama chrome.notifications.create no fim de TODA rodada do guarda (guarda-fundo.js avisar()).
// semToast(ctx, rotulo): (re)instala o stub no service worker ATUAL e confere; chamar antes de CADA rodada (se o service worker reiniciou, o stub some). Imprime "stub ativo". Sem DREDS_TESTE=1 não faz nada (no Linux/nuvem não há toast).
export const SEM_TOAST = process.env.DREDS_TESTE === '1';
const stubNoSW = () => {
  if (!(chrome.notifications.create && chrome.notifications.create.__brasaStub)) {
    const feitas = self.__brasaNotifStub || (self.__brasaNotifStub = {});
    const create = (id, o, cb) => { feitas[id] = o; if (typeof cb === 'function') cb(id); return Promise.resolve(id); };
    create.__brasaStub = true;
    chrome.notifications.create = create;
    chrome.notifications.getAll = (cb) => { const c = Object.assign({}, feitas); if (typeof cb === 'function') cb(c); return Promise.resolve(c); };
  }
  return chrome.notifications.create.__brasaStub === true;
};
// Instalações em andamento (listener do evento 'serviceworker'): semToast espera todas antes de reinstalar e conferir.
const stubPendentes = new Set();
// Reinstalações que não deram certo em 20 x 250 ms: semToast reprova na próxima conferência (não no ato, porque ao fechar o contexto o service worker morre e a reinstalação falha sem que haja rodada nenhuma).
const stubFalhas = [];
const aguardarStubs = async () => { while (stubPendentes.size) await Promise.allSettled([...stubPendentes]); };
// Devolve true (stub entrou) ou null (sem DREDS_TESTE). Se o stub não entrou, LANÇA erro (nunca devolve false): sem stub o guarda mandaria toast de verdade no PC do André, então a rodada não começa.
// "stub ativo" só é impresso no caminho ok; o rótulo do check é neutro porque também aparece na falha.
export async function semToast(ctx, rotulo) {
  if (!SEM_TOAST) return null;
  await aguardarStubs();
  if (stubFalhas.length) { check(`stub reinstalado em todo service worker novo (falhou em ${stubFalhas.length}: ${stubFalhas.join(', ')})`, false); console.log(`SEM STUB · ${rotulo} · reinstalação falhou antes · rodada abortada`); throw new Error(`semToast falhou (${rotulo}): o stub não voltou num service worker reiniciado`); }
  let ok = false;
  for (let i = 0; i < 40 && !ok; i++) {
    const sw = ctx.serviceWorkers()[0];
    if (sw) { try { ok = await sw.evaluate(stubNoSW); } catch (_) { ok = false; } }
    if (!ok) await wait(250);
  }
  check(`stub de notificação conferido antes da rodada (${rotulo}): chrome.notifications.create trocado, sem toast no SO`, ok);
  if (!ok) { console.log(`SEM STUB · ${rotulo} · rodada abortada`); throw new Error(`semToast falhou (${rotulo}): sem stub não há rodada do guarda`); }
  console.log(`stub ativo · ${rotulo}`);
  return true;
}
// Rodada de CI (DREDS_TESTE=1): o fuso que o Chromium usa tem de ser America/Sao_Paulo (offset 180), na página E no service worker da extensão (onde o guarda roda).
// No Windows o Chromium pode ignorar TZ e usar o relógio do sistema; este teste mostra isso. Imprime o valor lido em todo launch.
const FUSO_ESPERADO = Number(process.env.BRASA_FUSO_OFFSET || 180);
async function conferirFuso(ctx, sw) {
  const ler = () => [new Date().getTimezoneOffset(), Intl.DateTimeFormat().resolvedOptions().timeZone];
  let nosw = null, napag = null;
  try { nosw = await sw.evaluate(ler); } catch (e) { nosw = ['erro: ' + String(e && e.message || e).split('\n')[0], '?']; }
  // sem página aberta: abre uma about:blank só para ler o fuso e fecha (a checagem da página nunca é pulada em silêncio)
  try { let pg = ctx.pages()[0], extra = false; if (!pg) { pg = await ctx.newPage(); extra = true; } napag = await pg.evaluate(ler); if (extra) await pg.close().catch(() => {}); } catch (_) {}
  console.log(`fuso do Chromium · service worker: ${nosw[1]} offset ${nosw[0]} · página: ${napag ? napag[1] + ' offset ' + napag[0] : 'sem página'} · esperado ${FUSO_ESPERADO}`);
  check(`fuso do Chromium no service worker = ${FUSO_ESPERADO} (America/Sao_Paulo); veio ${nosw[0]} ${nosw[1]}`, nosw[0] === FUSO_ESPERADO);
  check(`fuso do Chromium na página = ${FUSO_ESPERADO}; veio ${napag ? napag[0] + ' ' + napag[1] : 'sem página para conferir fuso'}`, !!napag && napag[0] === FUSO_ESPERADO);
}
export const portaLivre = () => new Promise((ok, no) => { const sv = net.createServer(); sv.listen(0, '127.0.0.1', () => { const p = sv.address().port; sv.close(() => ok(p)); }); sv.on('error', no); });
// cdpPorta: abre também a porta de depuração do Chromium (para o teste falar CDP direto com o service worker)
export async function abrir({ locale = 'pt-BR', ext = EXT, headless = true, colorScheme = 'light', perfil = null, antes = null, cdpPorta = null, args: extras = [] } = {}) {
  const dir = perfil || fs.mkdtempSync(path.join(os.tmpdir(), 'brasa-prof-')); if (!perfil) perfis.add(dir);
  const exe = NAVS[NAV] && NAVS[NAV].find((x) => fs.existsSync(x));
  const ctx = await chromium.launchPersistentContext(dir, Object.assign({
    headless: exe ? false : headless, viewport: { width: 1280, height: 860 }, locale, deviceScaleFactor: 1, colorScheme,
    args: extras.concat(cdpPorta ? [`--remote-debugging-port=${cdpPorta}`] : []).concat([`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--no-first-run', '--no-default-browser-check']).concat(exe && headless ? ['--headless=new'] : []),
  }, exe ? { executablePath: exe } : { channel: 'chromium' }));
  if (antes) await antes(ctx);
  // service worker que reinicia: reinstala o stub assim que sobe. Lacuna: entre o reinício e a 1ª avaliação (poucos ms) um alarme (br-gconf) poderia rodar sem stub; semToast() espera estas instalações e reconfere antes de cada rodada provocada pelo teste.
  if (SEM_TOAST) ctx.on('serviceworker', (w) => { const pr = (async () => { for (let i = 0; i < 20; i++) { try { if (await w.evaluate(stubNoSW)) return; } catch (_) {} await wait(250); } console.log('stub: NÃO reinstalado no service worker novo'); stubFalhas.push(w.url()); })(); stubPendentes.add(pr); pr.finally(() => stubPendentes.delete(pr)); });
  const fechar = ctx.close.bind(ctx);
  ctx.close = async (...a) => { try { return await fechar(...a); } finally { if (!perfil) { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); perfis.delete(dir); } catch (_) {} } } };
  ctx.setDefaultTimeout(60000);
  let [sw] = ctx.serviceWorkers();
  if (!sw) { try { sw = await ctx.waitForEvent('serviceworker', { timeout: 30000 }); } catch (e) { await ctx.close().catch(() => {}); throw new Error('a extensão não subiu o service worker em 30 s (registro falhou?): ' + String(e && e.message || e).split('\n')[0]); } }
  const extId = sw.url().split('/')[2];
  if (SEM_TOAST) await conferirFuso(ctx, sw);
  return { ctx, sw, extId, dir };
}
// pula o tutorial (para testes que não são da fase 0)
export const semTutorial = (sw) => sw.evaluate(() => { const v = chrome.runtime.getManifest().version; return chrome.storage.local.set({ 'br.onboard': { tutorial: 'visto', visto: v, novLidas: v } }); });

// estado da interface (shadow root do host 'brasa-ui' e o botão da barra lateral)
export const estado = (p) => p.evaluate(() => {
  const h = document.querySelector('brasa-ui'), r = h && h.shadowRoot;
  const card = r && r.querySelector('.card'), toast = r && r.querySelector('.toast');
  const menu = r && r.querySelector('.menu .pn');
  const w = document.getElementById('brasa-nav'), b = w && w.querySelector('button');
  const mais = document.querySelector('[data-e2e="nav-more-menu"]');
  let maisItem = mais; while (maisItem && w && maisItem.parentElement !== w.parentElement) maisItem = maisItem.parentElement;
  const flut = r && r.querySelector('.flut');
  return {
    hosts: document.querySelectorAll('brasa-ui').length, btns: document.querySelectorAll('#brasa-nav').length,
    btn: !!b, btnLabel: b ? b.textContent.trim() : null, btnLogoAbaixoDoMais: !!(w && maisItem && w.previousElementSibling === maisItem), btnClasse: b ? b.className : null,
    flut: !!(flut && getComputedStyle(flut).display !== 'none' && flut.getBoundingClientRect().width > 0), // o que está NA TELA, não o atributo
    card: card && !card.hidden ? { title: (card.querySelector('.ttl b') || {}).textContent, x: !!card.querySelector('.x'), text: card.textContent } : null,
    toast: toast && !toast.hidden && toast.classList.contains('on') ? toast.querySelector('.msg').textContent : null,
    menu: !!menu, menuTexto: menu ? menu.textContent.replace(/\s+/g, ' ') : '', tema: r ? r.querySelector('.brasa').dataset.theme : null,
    aba: menu ? (menu.querySelector('.tabs [aria-selected=true]') || {}).textContent : null,
  };
});
// clica num seletor dentro do shadow root do host
export const clicar = (p, sel) => p.evaluate((s) => { const e = document.querySelector('brasa-ui').shadowRoot.querySelector(s); if (!e) return false; e.click(); return true; }, sel);
export const texto = (p, sel) => p.evaluate((s) => { const h = document.querySelector('brasa-ui'); const e = h && h.shadowRoot.querySelector(s); return e ? e.textContent : null; }, sel);
// pergunta direto ao page.js (mundo MAIN) pela ponte de eventos, como o content script faz
export const ponte = (p, op, ...args) => p.evaluate(([op, args]) => new Promise((ok) => {
  const id = 't' + Math.random().toString(36).slice(2);
  const f = (e) => { const m = JSON.parse(e.detail); if (m.id === id) { document.removeEventListener('brasa:e', f); ok(m.data); } };
  document.addEventListener('brasa:e', f);
  document.dispatchEvent(new CustomEvent('brasa:c', { detail: JSON.stringify({ id, op, args }) }));
  setTimeout(() => ok(null), 2000);
}), [op, args]);
export const lerStorage = (sw, k) => sw.evaluate(async (k) => (await chrome.storage.local.get(k))[k], k);
