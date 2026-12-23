// Visuell QA av kortene «fra prat til ferdig side»: node scripts/shoot-journey.cjs <utmappe> [navn]
const { chromium } = require('playwright');
(async () => {
  const [, , out, name = ''] = process.argv;
  const b = await chromium.launch({ channel: 'chrome' });
  await Promise.all([[390, 844], [1440, 900]].map(async ([w, h]) => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', (e) => console.log('FEIL', e.message));
    await p.goto((process.env.BASE || 'http://localhost:4322') + '/', { waitUntil: 'networkidle' });
    if (name) await p.fill('[data-sb-name]', name);
    // offsetTop påvirkes av sticky, så posisjonene regnes ut fra høydene
    const ys = await p.evaluate(() => {
      const ol = document.querySelector('.journey'); let y = ol.getBoundingClientRect().top + scrollY;
      return [...ol.children].map((c) => { const t = y; y += c.offsetHeight + 20; return t - 110; });
    });
    for (let i = 0; i < 4; i++) {
      await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), ys[i]);
      await p.waitForTimeout(700);
      await p.screenshot({ path: `${out}/j${i + 1}-${w}.png` });
    }
    const r = p.locator('[data-range]'); await r.focus(); await r.press('End');
    console.log(w, 'glider:', await p.evaluate(() => document.querySelector('[data-compare]').style.getPropertyValue('--at')), 'overflow:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  }));
  await b.close();
})();
