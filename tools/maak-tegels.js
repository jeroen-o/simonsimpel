// Rendert tegeltjes uit tegeltjes/tegels.json naar PNG (1080x1080) met de
// tekenlogica van tegelmaker.html, zodat site en afbeeldingen gelijk blijven.
// Gebruik: node tools/maak-tegels.js 150 151   (zonder nummers: alles wat nog geen PNG heeft)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const outDir = path.join(root, 'tegeltjes');
const tegels = JSON.parse(fs.readFileSync(path.join(outDir, 'tegels.json'), 'utf8'));
const bestand = (n) => path.join(outDir, `simonsimpel-nr${n}-square-1080x1080.png`);

const gevraagd = process.argv.slice(2).map(Number);
const lijst = tegels.filter((t) =>
  gevraagd.length ? gevraagd.includes(t.nummer) : !fs.existsSync(bestand(t.nummer)));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(root, 'tegelmaker.html'), { waitUntil: 'domcontentloaded' });
  for (const t of lijst) {
    const svg = await page.evaluate((o) => buildSVG(o), {
      quote: t.spreuk, number: String(t.nummer), theme: t.thema,
      format: 'square', showBrand: true, showAvatar: false,
    });
    await page.setContent(`<body style="margin:0">${svg}</body>`);
    await page.locator('svg').screenshot({ path: bestand(t.nummer) });
    console.log('gemaakt:', path.relative(root, bestand(t.nummer)));
    await page.goto('file://' + path.join(root, 'tegelmaker.html'), { waitUntil: 'domcontentloaded' });
  }
  await browser.close();
})();
