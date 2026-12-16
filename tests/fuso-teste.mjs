// Fuso que o Node e o Chromium veem. Uso: node fuso-teste.mjs node <offset esperado> | node fuso-teste.mjs chromium <offset esperado>
// Offset no formato de getTimezoneOffset(): America/Sao_Paulo = 180, Asia/Tokyo = -540. Sai com 1 se diferir.
import './env.mjs';
const modo = process.argv[2] || 'node';
const esperado = Number(process.argv[3] ?? 180);
let off, tz;
if (modo === 'chromium') {
  const { chromium } = await import('playwright');
  const b = await chromium.launch({ headless: true });
  const p = await b.newPage();
  [off, tz] = await p.evaluate(() => [new Date().getTimezoneOffset(), Intl.DateTimeFormat().resolvedOptions().timeZone]);
  await b.close();
} else {
  off = new Date().getTimezoneOffset();
  tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
}
const ok = off === esperado;
console.log(`${modo}: fuso ${tz} offset ${off} (esperado ${esperado}) BRASA_TZ=${process.env.BRASA_TZ || ''} TZ=${process.env.TZ || ''}`);
process.exit(ok ? 0 : 1);
