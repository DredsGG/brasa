// Ajudas de CDP para os testes do portão: falar COMO o content script da Brasa e matar o service worker no meio.
import { until } from './lib.mjs';

const ehDaBrasa = (m) => m.auxData && m.auxData.type === 'isolated' && m.name === 'Brasa'; // o mundo da extensão (o do Playwright tem outro nome)
// devolve uma função (expressão) => valor, que roda no mundo isolado do content script (onde existe chrome.runtime com o id da Brasa)
export async function comoConteudo(ctx, page) {
  const cdp = await ctx.newCDPSession(page);
  const mundos = [];
  cdp.on('Runtime.executionContextCreated', (e) => mundos.push(e.context));
  cdp.on('Runtime.executionContextDestroyed', (e) => { const i = mundos.findIndex((m) => m.id === e.executionContextId); if (i >= 0) mundos.splice(i, 1); });
  await cdp.send('Runtime.enable');
  const mundo = await until(() => mundos.filter((m) => ehDaBrasa(m)).pop() || null, 15000);
  if (!mundo) throw new Error('mundo isolado do content script não apareceu');
  return async (expressao) => {
    const m = mundos.filter((x) => ehDaBrasa(x)).pop() || mundo;
    const r = await cdp.send('Runtime.evaluate', { expression: expressao, contextId: m.id, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('no content script: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  };
}

// mata o service worker da extensão (como o navegador faz quando ele dorme ou morre no meio de uma tarefa)
export async function matarSW(ctx, page) {
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('ServiceWorker.enable');
  await cdp.send('ServiceWorker.stopAllWorkers');
  await cdp.detach().catch(() => {});
}
// espera o service worker (re)aparecer e devolve o handle novo
export const esperarSW = (ctx, ms = 20000) => until(() => ctx.serviceWorkers().find((w) => /chrome-extension:\/\//.test(w.url())) || null, ms, 100);
