// node render.js geo-studocu  -> out/geo-studocu-1.png, -2.png, -3.png (1600x1200 each)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const name = process.argv[2] || 'geo-studocu';

(async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  await page.goto('file://' + path.join(__dirname, name + '.html'));
  await page.evaluate(() => document.fonts.ready);
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  const slides = await page.$$('.slide');
  for (let i = 0; i < slides.length; i++) {
    const out = path.join(__dirname, 'out', `${name}-${i + 1}.png`);
    await slides[i].screenshot({ path: out });
    console.log('wrote', path.relative(__dirname, out));
  }
  await browser.close();
})();
