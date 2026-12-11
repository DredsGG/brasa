// Portão, passo 6: o service worker morre NO MEIO de cada mensagem que o fundo trata (sw.js e guarda-fundo.js) e o estado volta:
// o storage.local fica coerente, os alarmes (procura, disco e guarda-foguinho) continuam marcados e a mensagem seguinte é atendida.
// Para o guarda-foguinho a morte vem no pior momento (logo depois de a página enviar) e depois se confere que ninguém recebe duas
// mensagens no mesmo dia. Só as Mensagens simuladas (mock-dm.mjs): nenhuma mensagem real. Uso: node e2e-sw-morto.mjs
import { abrir, esperarGuia, check, fim, until, wait, lerStorage, semTutorial, semToast } from './lib.mjs';
import { rotas } from './mock.mjs';
import { CONV } from './mock-dm.mjs';
import { comoConteudo, matarSW, esperarSW } from './cdp.mjs';

// Nada sai para a internet de verdade: o proxy do Chromium aponta para uma porta morta, então só passa o que o Playwright atende (as rotas do simulado).
// (Visto: sem isso, a 1ª navegação da aba que o apply abre escapou da rota e carregou a página REAL do GitHub.)
const { ctx, extId } = await abrir({ args: ['--proxy-server=http://127.0.0.1:9'] });
let sw = await esperarSW(ctx);
await esperarGuia(ctx).then((g) => g && g.close());
await semTutorial(sw);
const st = await rotas(ctx, { persistirEnvios: true }); // o TikTok de verdade guarda o que foi enviado; a página recarregada mostra
// qualquer pedido a github.com e *.githubusercontent.com é ABORTADO (o apply abriria a página do Release: nenhuma aba real pode ir lá); api.github.com segue no simulado
const abortados = [];
await ctx.route(/^https:\/\/(github\.com|[^/]+\.githubusercontent\.com)\//, (route) => { abortados.push(route.request().url()); route.abort(); });
ctx.on('requestfailed', (r) => { if (/^https:\/\/(github\.com|[^/]+\.githubusercontent\.com)\//.test(r.url())) abortados.push('(falhou) ' + r.url()); });
const base = `chrome-extension://${extId}/`;
const popup = await ctx.newPage(); await popup.goto(base + 'popup/popup.html');
const tt = await ctx.newPage(); await tt.goto('https://www.tiktok.com/foryou');
await until(() => tt.evaluate(() => window.__mock && window.__mock.pronto));
const naPagina = await comoConteudo(ctx, tt);
const ev = (f, a) => sw.evaluate(f, a);
const novoSW = async () => { sw = await esperarSW(ctx); return sw; };

// conversas coletadas na página de Mensagens (como a pessoa faria) e duas marcadas
const dm = await ctx.newPage(); await dm.goto('https://www.tiktok.com/messages');
await dm.waitForSelector('[data-e2e="dm-new-conversation-item"]');
await until(async () => { const c = await lerStorage(sw, 'br.fog.convs'); return c && c[CONV.Ana] && c[CONV.Gabi] ? c : null; }, 20000);
await ev((m) => chrome.storage.local.get('br.ajustes').then((l) => chrome.storage.local.set({ 'br.ajustes': Object.assign({}, l['br.ajustes'] || {}, { guardaPausaMin: 0.2, guardaPausaMax: 0.6 }), 'br.fog.frases': ['oi de sempre'], 'br.fog.marcadas': {}, 'br.contador': { dia: '2026-12-04', anuncio: 3, live: 1, loja: 0, ids: ['a', 'b'] } })), { a: CONV.Ana, g: CONV.Gabi });

const CHAVES = ['br.ajustes', 'br.fog.marcadas', 'br.fog.frases', 'br.contador'];
const ALARMES = ['br-procura', 'br-disco', 'br-g1', 'br-g2', 'br-gconf'];
const lerEstado = () => ev(async (ch) => { const all = await chrome.storage.local.get(ch); return JSON.stringify(all); }, CHAVES);
const alarmes = () => ev(async () => (await chrome.alarms.getAll()).map((a) => a.name));
const diag = () => popup.evaluate(() => chrome.runtime.sendMessage({ type: 'brasa:update', cmd: 'diag' }).then((r) => r, () => null));
const doPopup = (m) => popup.evaluate((x) => chrome.runtime.sendMessage(x).then((r) => r === undefined ? null : r, (e) => ({ __erro: String(e && e.message || e).slice(0, 80) })), m);
const doConteudo = (m) => naPagina(`chrome.runtime.sendMessage(${JSON.stringify(m)}).then((r) => r === undefined ? null : r, (e) => ({ __erro: String(e && e.message || e).slice(0, 80) }))`);
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

// 0) controle do apply: abre a página do Release (aqui: abortada, nenhuma aba real)
{
  await doPopup({ type: 'brasa:update', cmd: 'apply' });
  const url = await until(() => abortados[0] || null, 15000);
  check('apply: o pedido a github.com foi abortado pela rota do teste (nenhuma página real do GitHub abriu)', !!url, { abortados: abortados.slice(0, 3) });
  await ev(async () => { for (const t of await chrome.tabs.query({})) if (/github\.com/.test(t.url + (t.pendingUrl || ''))) await chrome.tabs.remove(t.id).catch(() => {}); });
}
// 1) cada tipo de mensagem: manda, mata o service worker no meio, confere
const CASOS = [
  ['brasa:update/check', () => doPopup({ type: 'brasa:update', cmd: 'check' })],
  ['brasa:update/check-soft', () => doPopup({ type: 'brasa:update', cmd: 'check-soft' })],
  ['brasa:update/apply', () => doPopup({ type: 'brasa:update', cmd: 'apply' })],
  ['brasa:update/guide', () => doPopup({ type: 'brasa:update', cmd: 'guide', data: '#usar' })],
  ['brasa:update/diag', () => doPopup({ type: 'brasa:update', cmd: 'diag' })],
  ['brasa:baixar/arquivos', () => doConteudo({ type: 'brasa:baixar', cmd: 'arquivos', itens: [{ url: PNG, nome: 'Brasa/teste-portao.png' }] })],
  ['brasa:guarda/conferir', () => doPopup({ type: 'brasa:guarda', cmd: 'conferir' })],
  ['brasa:guarda/ensaio', () => doPopup({ type: 'brasa:guarda', cmd: 'ensaio' })], // sem marcadas: responde "nada"; com marcadas é a parte 3
  ['brasa:guarda/agendar', () => doPopup({ type: 'brasa:guarda', cmd: 'agendar' })],
  ['brasa:guarda/abrirMensagens', () => doPopup({ type: 'brasa:guarda', cmd: 'abrirMensagens' })],
  ['brasa:guarda/pedirFechado', () => doPopup({ type: 'brasa:guarda', cmd: 'pedirFechado' })],
];
// (sem conversa marcada aqui: "conferir" não abre rodada; a rodada é o caso da parte 2)
for (const [nome, mandar] of CASOS) {
  const antes = await lerEstado();
  await ev(() => { globalThis.__vivo = true; });
  const voo = mandar().catch(() => null); // não espera: a mensagem está em andamento quando o service worker morre
  await wait(60);
  await matarSW(ctx, popup);
  await voo; await wait(800);
  const r = await diag();
  check(`${nome}: depois da morte, a mensagem seguinte é atendida`, !!(r && typeof r.instalacao === 'string'), r);
  await novoSW();
  check(`${nome}: o service worker morreu de verdade (a memória dele zerou)`, (await ev(() => globalThis.__vivo)) === undefined);
  const dep = await lerEstado();
  check(`${nome}: o storage do usuário (ajustes, marcadas, frases, contador) fica igual e legível`, dep === antes, dep === antes ? undefined : { antes, dep });
  const al = await alarmes();
  check(`${nome}: os alarmes continuam marcados`, ALARMES.every((a) => al.includes(a)), al);
  const u = await lerStorage(sw, 'br.update');
  check(`${nome}: br.update (procura de versão) é um objeto inteiro, não pela metade`, u === undefined || (u && typeof u === 'object' && !Array.isArray(u)), u && Object.keys(u));
  // fecha as abas que o caso abriu (guia, mensagens, popup), menos as do teste
  await ev(async (ids) => { for (const t of await chrome.tabs.query({})) if (!ids.includes(t.url) && /COMO-INSTALAR|popup\.html\?aba|github\.com|messages#brasa-guarda/.test(t.url + (t.pendingUrl || ''))) await chrome.tabs.remove(t.id).catch(() => {}); }, []);
}

// 2) guarda-foguinho: a morte logo depois de a página enviar (pior momento) e a recuperação da rodada
const enviosPor = () => { const m = {}; for (const e of st.ev) if (e.guarda && e.t === 'enviou') m[e.conv] = (m[e.conv] || 0) + 1; return m; };
await ev((m) => chrome.storage.local.set({ 'br.fog.marcadas': { [m.a]: true, [m.g]: true } }), { a: CONV.Ana, g: CONV.Gabi });
await ev(() => chrome.storage.local.remove(['br.fog.run', 'br.envio', 'br.fog.dia']));
st.ev.length = 0;
await semToast(ctx, 'e2e-sw-morto: agora (SW morto no meio)');
const resp = await doPopup({ type: 'brasa:guarda', cmd: 'agora' });
check('guarda: "Mandar agora" aceito (2 conversas marcadas na fila)', resp && resp.ok === true && resp.fila === 2, resp);
const mandou = await until(() => st.ev.some((e) => e.guarda && e.t === 'enviou') || null, 120000, 20);
check('guarda: a primeira mensagem (simulada) saiu', !!mandou);
await matarSW(ctx, popup); await wait(1200);
const r1 = await diag();
check('guarda, morto logo depois do envio: a mensagem seguinte é atendida', !!(r1 && r1.instalacao), r1);
await novoSW();
const run = await lerStorage(sw, 'br.fog.run');
check('guarda: a rodada morreu no meio e o storage mostra isso (br.fog.run), sem lixo pela metade', run === undefined || (run && typeof run === 'object' && Array.isArray(run.fila)), run && Object.keys(run));
const al2 = await alarmes();
check('guarda: os alarmes do guarda-foguinho continuam marcados', ALARMES.every((a) => al2.includes(a)), al2);
// a rodada parada fica "em andamento" por 3 min; passado o prazo, a vigia fecha a janela e libera
await ev(async () => { const r = (await chrome.storage.local.get('br.fog.run'))['br.fog.run']; if (r) { r.pulso = Date.now() - 4 * 60e3; await chrome.storage.local.set({ 'br.fog.run': r }); } });
await ev(() => globalThis.__brasaGuarda.vigiar());
await wait(500);
check('guarda: a vigia limpa a rodada parada (br.fog.run e br.envio)', !(await lerStorage(sw, 'br.fog.run')) && !(await lerStorage(sw, 'br.envio')));
check('guarda: a janela do guarda foi fechada', !(await ev(async () => (await chrome.tabs.query({})).some((t) => /brasa-guarda/.test(t.url + (t.pendingUrl || ''))))));
// de novo: tem que terminar sozinho e ninguém recebe duas mensagens no dia
await semToast(ctx, 'e2e-sw-morto: agora depois da recuperação');
const r2 = await doPopup({ type: 'brasa:guarda', cmd: 'agora' });
check('guarda: depois da recuperação, "Mandar agora" volta a ser aceito ou não há mais nada a mandar', !!(r2 && (r2.ok || r2.nada)), r2);
if (r2 && r2.ok) await until(async () => ((await lerStorage(sw, 'br.log')) || []).filter((x) => x.k === 'fogFim').length >= 1 || null, 150000, 500);
await wait(1500);
const por = enviosPor();
check('guarda: ninguém recebeu duas mensagens no mesmo dia (D-003 e D-006), mesmo com a morte no meio', Object.values(por).every((n) => n <= 1) && Object.keys(por).length >= 1, por);
check('guarda: nenhuma janela do guarda sobrou e a trava de recarga foi liberada', !(await ev(async () => (await chrome.tabs.query({})).some((t) => /brasa-guarda/.test(t.url + (t.pendingUrl || ''))))) && !(await lerStorage(sw, 'br.envio')));

// 3) ensaio (faz tudo menos apertar enviar): morto no meio (logo depois de digitar), recupera e termina sem enviar nada
// outras duas conversas (as da parte 2 já receberam a mensagem do dia e o ensaio as pula); só as que digitariam: Fabi e Iris
await ev((m) => chrome.storage.local.set({ 'br.fog.marcadas': { [m.f]: true, [m.i]: true } }), { f: CONV.Fabi, i: CONV.Iris });
await ev(() => chrome.storage.local.remove(['br.fog.run', 'br.envio']));
const diaAntes = await lerStorage(sw, 'br.fog.dia');
const nEnviou0 = st.ev.filter((e) => e.guarda && e.t === 'enviou').length;
const n0 = st.ev.length;
await semToast(ctx, 'e2e-sw-morto: ensaio (SW morto no meio)');
const re = await doPopup({ type: 'brasa:guarda', cmd: 'ensaio' });
check('ensaio: aceito (2 conversas marcadas)', re && re.ok === true && re.fila === 2, re);
const digitou = await until(() => st.ev.slice(n0).some((e) => e.guarda && e.t === 'digitou') || null, 120000, 20);
check('ensaio: a página digitou (simulado)', !!digitou);
await matarSW(ctx, popup); await wait(1200);
const r3 = await diag();
check('ensaio, morto no meio: a mensagem seguinte é atendida', !!(r3 && r3.instalacao), r3);
await novoSW();
await ev(async () => { const r = (await chrome.storage.local.get('br.fog.run'))['br.fog.run']; if (r) { r.pulso = Date.now() - 4 * 60e3; await chrome.storage.local.set({ 'br.fog.run': r }); } });
await ev(() => globalThis.__brasaGuarda.vigiar());
await wait(500);
check('ensaio: a vigia limpa a rodada parada e fecha a janela', !(await lerStorage(sw, 'br.fog.run')) && !(await lerStorage(sw, 'br.envio')) && !(await ev(async () => (await chrome.tabs.query({})).some((t) => /brasa-guarda/.test(t.url + (t.pendingUrl || ''))))));
await semToast(ctx, 'e2e-sw-morto: ensaio depois da recuperação');
const re2 = await doPopup({ type: 'brasa:guarda', cmd: 'ensaio' });
check('ensaio: depois da recuperação volta a ser aceito', !!(re2 && re2.ok), re2);
const nFim = ((await lerStorage(sw, 'br.log')) || []).filter((x) => x.k === 'fogFim').length;
await until(async () => ((await lerStorage(sw, 'br.log')) || []).filter((x) => x.k === 'fogFim').length > nFim || null, 150000, 500);
await wait(1000);
check('ensaio: nenhuma mensagem foi enviada por ele (só digitou e apagou)', st.ev.filter((e) => e.guarda && e.t === 'enviou').length === nEnviou0, st.ev.filter((e) => e.guarda && e.t === 'enviou').length - nEnviou0);
check('ensaio: não gastou o dia (br.fog.dia igual)', JSON.stringify(await lerStorage(sw, 'br.fog.dia')) === JSON.stringify(diaAntes));
check('ensaio: nenhuma janela do guarda sobrou', !(await ev(async () => (await chrome.tabs.query({})).some((t) => /brasa-guarda/.test(t.url + (t.pendingUrl || ''))))) && !(await lerStorage(sw, 'br.envio')));

fim();
await ctx.close();
