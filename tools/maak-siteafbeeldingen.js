// Maakt de afbeeldingen waar de pagina's naar verwijzen: og-image.png,
// avatar-tegeltje.png, favicon-32.png en apple-touch-icon.png.
// Gebruik: node tools/maak-siteafbeeldingen.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const spreuk = 'Een goed idee past altijd op een tegeltje.';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  const maker = 'file://' + path.join(root, 'tegelmaker.html');
  const tegel = async (naam, opts, w, h) => {
    await page.goto(maker, { waitUntil: 'domcontentloaded' });
    const svg = await page.evaluate((o) => buildSVG(o), opts);
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<body style="margin:0">${svg}</body>`);
    await page.locator('svg').screenshot({ path: path.join(root, naam) });
    console.log('gemaakt:', naam);
  };
  await tegel('og-image.png', { quote: spreuk, number: '', theme: 'LEIDERSCHAP', format: 'landscape', showBrand: true, showAvatar: false }, 1200, 630);
  await tegel('avatar-tegeltje.png', { quote: spreuk, number: '', theme: '', format: 'square', showBrand: true, showAvatar: true }, 1080, 1080);
  const icoon = fs.readFileSync(path.join(root, 'favicon.svg'), 'utf8');
  for (const [naam, px] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180]]) {
    await page.setViewportSize({ width: px, height: px });
    await page.setContent(`<body style="margin:0">${icoon.replace('<svg ', `<svg width="${px}" height="${px}" `)}</body>`);
    await page.locator('svg').screenshot({ path: path.join(root, naam) });
    console.log('gemaakt:', naam);
  }
  await browser.close();
  require('./gedeeld').verklein(['og-image.png', 'avatar-tegeltje.png'].map((n) => path.join(root, n)));
})();
