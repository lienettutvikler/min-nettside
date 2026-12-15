// Tar ferske skjermbilder av caseprosjektene (kjør: node scripts/shoot-cases.mjs)
import { chromium } from 'playwright';
const out = 'src/assets/arbeid';
const sites = [
  { slug: 'clean-carz', url: 'https://cleancarz.netlify.app/' },
  { slug: 'handverker', url: 'https://hndverkernettside.netlify.app/' },
];
const browser = await chromium.launch({ channel: 'chrome' });
async function settle(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 400) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(120); }
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(1200);
}
for (const s of sites) {
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  await d.goto(s.url, { waitUntil: 'load' }); await settle(d);
  await d.screenshot({ path: `${out}/${s.slug}-forside.png` });
  const links = await d.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map(a => a.href).filter(h => h.startsWith(location.origin) && !h.includes('#') && h !== location.origin + '/'))]);
  console.log(s.slug, links);
  let i = 0;
  for (const l of links.slice(0, 3)) {
    await d.goto(l, { waitUntil: 'load' }); await settle(d);
    const name = new URL(l).pathname.replace(/\.html$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || `side-${++i}`;
    await d.screenshot({ path: `${out}/${s.slug}-${name}.png` });
  }
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await m.goto(s.url, { waitUntil: 'load' }); await settle(m);
  await m.screenshot({ path: `${out}/${s.slug}-mobil.png` });
}
await browser.close();
