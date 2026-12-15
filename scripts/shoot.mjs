// Visuell QA: node scripts/shoot.mjs <outdir> <path,path> [widths]
import { chromium } from 'playwright';
const [, , out, pathsArg = '/', widthsArg = '375,768,1280,1920'] = process.argv;
const base = process.env.BASE || 'http://localhost:4321';
const paths = pathsArg.split(',');
const widths = widthsArg.split(',').map(Number);
const b = await chromium.launch({ channel: 'chrome' });
const errors = [];
for (const w of widths) {
  const p = await b.newPage({ viewport: { width: w, height: w < 600 ? 812 : 900 } });
  p.on('console', (m) => m.type() === 'error' && errors.push(`${w} ${p.url()}: ${m.text()}`));
  p.on('pageerror', (e) => errors.push(`${w} ${p.url()}: ${e.message}`));
  for (const path of paths) {
    await p.goto(base + path, { waitUntil: 'networkidle' });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 80)); } scrollTo({ top: 0, behavior: 'instant' }); });
    await p.waitForTimeout(900);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    if (overflow) errors.push(`${w} ${path}: HORISONTAL OVERFLOW`);
    const name = (path === '/' ? 'forside' : path.replace(/^\//, '').replace(/[\/?=&]/g, '_')) + `-${w}.png`;
    await p.screenshot({ path: `${out}/${name}`, fullPage: true });
  }
  await p.close();
}
await b.close();
console.log(errors.length ? errors.join('\n') : 'Ingen konsollfeil / overflow');
