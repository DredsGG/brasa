// Portão, passo 5 (regra de código 14): mensagem de remetente errado ou de forma errada não faz NADA e não recebe resposta.
// Remetentes: o "popup" (página da extensão em aba) e o content script do TikTok simulado são certos; o guia (COMO-INSTALAR.html) é errado
// para o service worker. Só TikTok simulado; nenhuma mensagem real. Uso: node e2e-mensagens.mjs
import { abrir, esperarGuia, check, fim, until, wait, estado, semTutorial } from './lib.mjs';
import { rotas } from './mock.mjs';
import { comoConteudo } from './cdp.mjs';

const { ctx, sw, extId } = await abrir();
await esperarGuia(ctx).then((g) => g && g.close());
await semTutorial(sw);
await rotas(ctx);
const base = `chrome-extension://${extId}/`;
const popup = await ctx.newPage(); await popup.goto(base + 'popup/popup.html');
const guia = await ctx.newPage(); await guia.goto(base + 'COMO-INSTALAR.html');
const tt = await ctx.newPage(); await tt.goto('https://www.tiktok.com/foryou');
await until(() => tt.evaluate(() => window.__mock && window.__mock.pronto));
const naPagina = await comoConteudo(ctx, tt); // roda no mundo do content script da Brasa

// manda e diz o que voltou: { resp } (resp null = a porta fechou sem resposta, ninguém tratou) ou { sem: true } (erro de entrega)
const mudo = (x) => !!(x.sem || x.resp === null);
const enviar = (pg, msg) => pg.evaluate((m) => chrome.runtime.sendMessage(m).then((resp) => ({ resp: resp === undefined ? null : resp }), (e) => ({ sem: true, erro: String(e && e.message || e).slice(0, 80) })), msg);
const deConteudo = (msg) => naPagina(`chrome.runtime.sendMessage(${JSON.stringify(msg)}).then((resp) => ({ resp: resp === undefined ? null : resp }), (e) => ({ sem: true, erro: String(e && e.message || e).slice(0, 80) }))`);
const foto = () => sw.evaluate(async () => {
  const all = await chrome.storage.local.get(null);
  // o que a pessoa configurou e o que conta o dia; fora o que muda sozinho (procura de versão, registro, relógio)
  const f = {}; for (const k of ['br.ajustes', 'br.fog.marcadas', 'br.fog.dia', 'br.fog.run', 'br.envio', 'br.onboard']) f[k] = all[k];
  return { storage: JSON.stringify(f), baixados: (await chrome.downloads.search({})).length, nomes: (globalThis.__brasaNomes || []).length, abas: (await chrome.tabs.query({})).length };
});
const igual = (a, b) => a.storage === b.storage && a.baixados === b.baixados && a.nomes === b.nomes && a.abas === b.abas; // campos que mudam sozinhos (br.update.procuradoEm, registro, relógio) ficam FORA da comparação

// 0) controles: o que é certo continua funcionando
let r = await enviar(popup, { type: 'brasa:update', cmd: 'diag' });
check('controle: popup → brasa:update/diag é respondido', r.resp && typeof r.resp.instalacao === 'string', r);
r = await deConteudo({ type: 'brasa:update', cmd: 'diag' });
check('controle: content script do TikTok → brasa:update/diag é respondido', r.resp && typeof r.resp.instalacao === 'string', r);
r = await enviar(popup, { type: 'brasa:guarda', cmd: 'agendar' });
check('controle: popup → brasa:guarda/agendar é respondido', r.resp && r.resp.ok === true, r);

// 1) forma errada (remetente certo): ninguém responde e nada muda
const ruins = [
  ['mensagem nula', null], ['texto solto', 'brasa:update'], ['número', 42], ['lista', ['brasa:update', 'diag']],
  ['update sem cmd', { type: 'brasa:update' }],
  ['update com cmd desconhecido', { type: 'brasa:update', cmd: 'apagar-tudo' }],
  ['update com cmd que não é texto', { type: 'brasa:update', cmd: { toString: 'x' } }],
  ['update/guide com âncora fora do padrão', { type: 'brasa:update', cmd: 'guide', data: '#<img src=x>' }],
  ['update/check com data em objeto', { type: 'brasa:update', cmd: 'check', data: { a: 1 } }],
  ['guarda com cmd desconhecido', { type: 'brasa:guarda', cmd: 'qualquer' }],
  ['guarda com cmd em objeto', { type: 'brasa:guarda', cmd: { x: 1 } }],
  ['type com maiúscula', { type: 'BRASA:UPDATE', cmd: 'check' }],
];
const antes = await foto();
for (const [nome, msg] of ruins) {
  const x = await enviar(popup, msg);
  check(`forma errada do popup: ${nome} → sem resposta`, mudo(x), x);
}
const depois = await foto();
check('forma errada: nenhuma aba, download nem ajuste mudou', igual(antes, depois), { antes, depois });

// o baixar só vale vindo do TikTok, com lista de {url, nome}
const baixarRuins = [
  ['itens em texto', { type: 'brasa:baixar', cmd: 'arquivos', itens: 'abc' }],
  ['itens sem url', { type: 'brasa:baixar', cmd: 'arquivos', itens: [{ nome: 'x' }] }],
  ['url que não é texto', { type: 'brasa:baixar', cmd: 'arquivos', itens: [{ url: 5, nome: 'x' }] }],
  ['cmd desconhecido', { type: 'brasa:baixar', cmd: 'apagar', itens: [] }],
  ['lista acima do teto de segurança (501)', { type: 'brasa:baixar', cmd: 'arquivos', itens: Array.from({ length: 501 }, () => ({ url: 'https://www.tiktok.com/x', nome: 'a' })) }],
];
const a1 = await foto();
for (const [nome, msg] of baixarRuins) { const x = await deConteudo(msg); check(`forma errada do baixar (do TikTok): ${nome} → sem resposta`, mudo(x), x); }
{ const d = await foto(); check('forma errada do baixar: nada foi baixado', igual(a1, d), igual(a1, d) ? undefined : { a1, d }); }

// 2) remetente errado (forma certa): o guia é página da extensão, mas não é quem manda comando ao fundo
const a2 = await foto();
r = await enviar(guia, { type: 'brasa:update', cmd: 'diag' });
check('remetente errado: guia → brasa:update/diag → sem resposta', mudo(r), r);
r = await enviar(guia, { type: 'brasa:update', cmd: 'check' });
check('remetente errado: guia → brasa:update/check → sem resposta', mudo(r), r);
r = await enviar(guia, { type: 'brasa:guarda', cmd: 'abrirMensagens' });
check('remetente errado: guia → brasa:guarda/abrirMensagens → sem resposta (nenhuma aba nova)', mudo(r), r);
r = await enviar(guia, { type: 'brasa:baixar', cmd: 'arquivos', itens: [{ url: 'https://www.tiktok.com/video/x.mp4', nome: 'Brasa/x.mp4' }] });
check('remetente errado: guia → brasa:baixar → sem resposta', mudo(r), r);
r = await enviar(popup, { type: 'brasa:baixar', cmd: 'arquivos', itens: [{ url: 'https://www.tiktok.com/video/x.mp4', nome: 'Brasa/x.mp4' }] });
check('remetente errado: popup → brasa:baixar → sem resposta (só o TikTok baixa)', mudo(r), r);
await wait(500);
{ const d = await foto(); check('remetente errado: nenhuma aba, download nem ajuste mudou', igual(a2, d), igual(a2, d) ? undefined : { a2, d }); }

// 3) o que vai PARA o content script: só o service worker manda; forma errada também é ignorada
const dePagina = (msg) => guia.evaluate(async (m) => { const [aba] = await chrome.tabs.query({ url: 'https://www.tiktok.com/*' }); return chrome.tabs.sendMessage(aba.id, m).then((resp) => ({ resp: resp === undefined ? null : resp }), (e) => ({ sem: true, erro: String(e && e.message || e).slice(0, 80) })); }, msg);
const doSW = (msg) => sw.evaluate(async (m) => { const [aba] = await chrome.tabs.query({ url: 'https://www.tiktok.com/*' }); return chrome.tabs.sendMessage(aba.id, m).then((resp) => ({ resp: resp === undefined ? null : resp }), (e) => ({ sem: true, erro: String(e && e.message || e).slice(0, 80) })); }, msg);
r = await doSW({ type: 'brasa:guarda-cmd', cmd: 'ping' });
check('controle: service worker → content script: ping do guarda é respondido', r.resp && r.resp.ok === true, r);
r = await dePagina({ type: 'brasa:guarda-cmd', cmd: 'ping' });
check('remetente errado: guia → content script: ping do guarda → sem resposta', mudo(r), r);
r = await doSW({ type: 'brasa:guarda-cmd', cmd: 'conversa' });
check('forma errada: conversa sem conv nem frase → sem resposta', mudo(r), r);
r = await doSW({ type: 'brasa:guarda-cmd', cmd: 'conversa', conv: 123, frase: { x: 1 } });
check('forma errada: conversa com conv e frase fora do tipo → sem resposta', mudo(r), r);
r = await doSW({ type: 'brasa:guarda-cmd', cmd: 'cmd-que-nao-existe' });
check('forma errada: cmd desconhecido do guarda → sem resposta', mudo(r), r);
r = await doSW({ type: 'brasa:guarda-cmd', cmd: 'ping' });
check('o guarda não ficou ocupado com as mensagens ruins', r.resp && r.resp.ocupado === false, r);
// o menu abre por mensagem do service worker (controle) e não por mensagem de remetente errado
await dePagina({ type: 'brasa:menu' });
await wait(700);
check('remetente errado: guia → content script: brasa:menu não abre o menu', !(await estado(tt)).menu);
await doSW({ type: 'brasa:menu' });
check('controle: service worker → brasa:menu abre o menu', !!(await until(async () => (await estado(tt)).menu)));

// 4) mais de 40 itens (até o teto de 500): o fundo continua cortando em 40, como antes (não fica sem resposta)
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const antesBaixar = await foto();
r = await deConteudo({ type: 'brasa:baixar', cmd: 'arquivos', itens: Array.from({ length: 41 }, (_, i) => ({ url: PNG, nome: `Brasa/portao-${i}.png` })) });
check('baixar com 41 itens: tem resposta e o fundo corta em 40', !!(r.resp && r.resp.ok === true && Array.isArray(r.resp.ids) && r.resp.ids.length === 40), r.resp && { ok: r.resp.ok, ids: r.resp.ids && r.resp.ids.length, erro: r.resp.erro });
const dBaixar = await foto();
check('baixar com 41 itens: exatamente 40 downloads pedidos (o 41º ficou de fora)', dBaixar.baixados - antesBaixar.baixados === 40 && dBaixar.nomes - antesBaixar.nomes === 40, { antes: antesBaixar.baixados, depois: dBaixar.baixados });

fim();
await ctx.close();
