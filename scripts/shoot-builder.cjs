// Visuell QA av nettsidebyggeren: node scripts/shoot-builder.cjs <utmappe> [navn]
const { chromium } = require('playwright');
(async () => {
  const [, , out, name = 'Bakkeland & Sønn'] = process.argv;
  const base = process.env.BASE || 'http://localhost:4322';
  const b = await chromium.launch({ channel: 'chrome' });
  for (const w of [390, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: w < 600 ? 2 : 1 });
    p.on('pageerror', (e) => console.log('FEIL', e.message));
    await p.goto(base + '/', { waitUntil: 'networkidle' });
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/hero-${w}.png` });
    await p.fill('[data-sb-name]', name);
    for (const k of ['bygg', 'salong', 'kafe', 'bil', 'regnskap']) {
      await p.check(`input[value=${k}]`, { force: true });
      await p.waitForTimeout(1300);
      await p.locator('.sb-window').screenshot({ path: `${out}/b-${k}-${w}.png` });
    }
    console.log(w, await p.locator('[data-sb-url]').textContent(), await p.locator('[data-sb-cta]').getAttribute('href'));
    await p.click('[data-sb-cta]');
    await p.waitForLoadState('networkidle');
    console.log('start:', await p.inputValue('#s-firma'), '|', await p.inputValue('#s-bransje'), '|', await p.inputValue('input[name=package]:checked'));
    await p.close();
  }
  await b.close();
})();
