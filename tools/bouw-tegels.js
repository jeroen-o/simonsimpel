// Bouwt alles wat van tegeltjes/tegels.json afhangt:
//  - tegeltjes/<nr>.html  (deelbare pagina per tegeltje, met eigen deelafbeelding)
//  - het raster 'Recente tegeltjes' in index.html (de zes nieuwste) en de ItemList in de JSON-LD
//  - sitemap.xml
// Gebruik: eerst `node tools/maak-tegels.js` (PNG's), daarna `node tools/bouw-tegels.js`.
const fs = require('fs');
const path = require('path');
const { root, SITE, esc, slug, DEELICOON, leesVoorbeelden, tegelpagina } = require('./gedeeld');
const vandaag = new Date().toISOString().slice(0, 10);
const tegels = JSON.parse(fs.readFileSync(path.join(root, 'tegeltjes/tegels.json'), 'utf8'))
  .sort((a, b) => b.nummer - a.nummer);
const thema = (t) => t.thema.charAt(0) + t.thema.slice(1).toLowerCase();
const png = (t) => `simonsimpel-nr${t.nummer}-square-1080x1080.png`;
// Paginanaam met de spreuk erin, bv. 151-zolang-wij-vergaderen-kan-niemand-een-fout-maken
const naam = (t) => `${t.nummer}-${slug(t.spreuk)}`;
const delen = (t) => `data-nr="${t.nummer}" data-pad="tegeltjes/${naam(t)}" data-beeld="tegeltjes/${png(t)}"`;

for (const t of tegels) {
  if (!fs.existsSync(path.join(root, 'tegeltjes', png(t)))) throw new Error(`PNG ontbreekt voor tegel ${t.nummer}: draai eerst tools/maak-tegels.js`);
}

// ---------- 1. Pagina per tegeltje ----------
const pagina = (t, i) => {
  const nieuwer = tegels[i - 1], ouder = tegels[i + 1];
  return tegelpagina({
    map: 'tegeltjes', bestand: naam(t), afbeelding: png(t), spreuk: t.spreuk, thema: thema(t), datum: t.datum,
    label: `Tegeltje № ${t.nummer}`, kopje: `№ ${t.nummer} ✦ ${thema(t)}`,
    titel: `“${t.spreuk}” — Tegeltje № ${t.nummer} | Simon Simpel`,
    beschrijving: `Tegeltje № ${t.nummer} van Simon Simpel over ${thema(t).toLowerCase()}: “${t.spreuk}”`,
    delen: delen(t),
    terug: { href: '../index.html#tegeltjes', tekst: 'Alle tegeltjes' },
    vorige: ouder && { href: `${naam(ouder)}.html`, tekst: `№ ${ouder.nummer}` },
    volgende: nieuwer && { href: `${naam(nieuwer)}.html`, tekst: `№ ${nieuwer.nummer}` },
  });
};
// Oude adressen (tegeltjes/<nr>.html) blijven werken en verwijzen door naar de pagina met de spreuk in de naam.
const doorverwijzing = (t) => `<!DOCTYPE html>
<html lang="nl"><head><meta charset="UTF-8">
<title>${esc(`Tegeltje № ${t.nummer} | Simon Simpel`)}</title>
<link rel="canonical" href="${SITE}tegeltjes/${naam(t)}.html">
<meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="0; url=${naam(t)}.html">
</head><body><p><a href="${naam(t)}.html">&ldquo;${esc(t.spreuk)}&rdquo;</a></p></body></html>
`;
const tegelmap = path.join(root, 'tegeltjes');
fs.readdirSync(tegelmap).filter((f) => f.endsWith('.html')).forEach((f) => fs.unlinkSync(path.join(tegelmap, f)));
tegels.forEach((t, i) => {
  fs.writeFileSync(path.join(tegelmap, `${naam(t)}.html`), pagina(t, i));
  fs.writeFileSync(path.join(tegelmap, `${t.nummer}.html`), doorverwijzing(t));
});

// ---------- 2. Raster en JSON-LD op de homepage ----------
const HOEK = '<path d="M2 2 L10 2 Q6 2 6 6 Q6 10 2 10 Z"/>';
const hoeken = ['tl', 'tr', 'bl', 'br'].map((h) => `          <svg class="tegel-corner ${h}" viewBox="0 0 24 24" fill="currentColor">${HOEK}</svg>`).join('\n');
const varianten = ['', ' v2', ' v3', ' v3', '', ' v2'];
const recent = tegels.slice(0, 6);
const raster = recent.map((t, i) => `
      <article class="tegel-item reveal">
        <div class="tegel${varianten[i]}">
${hoeken}
          <p class="tegel-quote">&ldquo;${esc(t.spreuk)}&rdquo;</p>
          <div class="tegel-meta">№ ${t.nummer} ✦ ${thema(t)}</div>
        </div>
        <div class="tegel-acties">
          <button type="button" data-delen ${delen(t)} data-spreuk="${esc(t.spreuk)}" aria-label="Deel tegeltje ${t.nummer}">${DEELICOON} Delen</button>
          <a href="tegeltjes/${naam(t)}.html" aria-label="Bekijk tegeltje ${t.nummer}">Bekijk</a>
        </div>
      </article>
`).join('');
let index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const m = index.match(/(<!-- TEGELS:START[^>]*-->)[\s\S]*?(<!-- TEGELS:END -->)/);
if (!m) throw new Error('TEGELS-markeringen niet gevonden in index.html');
index = index.replace(m[0], `${m[1]}\n${raster}\n${m[2]}`);
const ldm = index.match(/<script type="application\/ld\+json">\n([\s\S]*?)\n<\/script>/);
const ld = JSON.parse(ldm[1]);
for (const node of ld['@graph']) {
  if (node['@type'] === 'WebPage') node.dateModified = vandaag;
  if (node['@type'] === 'ItemList') {
    node.itemListElement = recent.map((t, i) => ({
      '@type': 'ListItem', position: i + 1, url: `${SITE}tegeltjes/${naam(t)}.html`,
      item: { '@type': 'Quotation', '@id': `${SITE}tegeltjes/${naam(t)}.html#tegeltje`, url: `${SITE}tegeltjes/${naam(t)}.html`, text: t.spreuk, about: thema(t), inLanguage: 'nl-NL', creator: { '@id': SITE + '#person' } },
    }));
  }
}
index = index.replace(ldm[1], () => JSON.stringify(ld, null, 2));
// Teller 'Tegeltjes geschreven' volgt het hoogste tegelnummer.
index = index.replace(/(<div class="stat-num" id="aantal-tegels">)\d+/, `$1${tegels[0].nummer}`);
fs.writeFileSync(path.join(root, 'index.html'), index);

// ---------- 3. Sitemap ----------
const vast = [['', 'weekly', '1.0'], ['tegelmaker.html', 'monthly', '0.8'], ['voorbeelden.html', 'monthly', '0.7'], ['contact.html', 'yearly', '0.5'], ['privacy.html', 'yearly', '0.3']];
const oudeSitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const oudeDatum = (loc) => (oudeSitemap.match(new RegExp(`<loc>${loc.replace(/[.]/g, '\\.')}</loc><lastmod>([^<]+)`)) || [])[1];
const regels = [
  ...vast.map(([p, f, pr]) => `  <url><loc>${SITE}${p}</loc><lastmod>${p === '' ? vandaag : (oudeDatum(SITE + p) || vandaag)}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`),
  ...tegels.map((t) => `  <url><loc>${SITE}tegeltjes/${naam(t)}.html</loc><lastmod>${t.datum || oudeDatum(`${SITE}tegeltjes/${naam(t)}.html`) || vandaag}</lastmod><changefreq>yearly</changefreq><priority>0.6</priority></url>`),
  ...leesVoorbeelden().map((v) => `  <url><loc>${SITE}voorbeelden/${v.slug}.html</loc><lastmod>${oudeDatum(`${SITE}voorbeelden/${v.slug}.html`) || vandaag}</lastmod><changefreq>yearly</changefreq><priority>0.4</priority></url>`),
  ...['en', 'de', 'fr'].filter((c) => fs.existsSync(path.join(root, `tegeltjes/voorbeelden.${c}.txt`))).flatMap((c) => [
    `  <url><loc>${SITE}${c}/</loc><lastmod>${oudeDatum(`${SITE}${c}/`) || vandaag}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`,
    ...leesVoorbeelden(`tegeltjes/voorbeelden.${c}.txt`).map((v) => `  <url><loc>${SITE}${c}/${v.slug}.html</loc><lastmod>${oudeDatum(`${SITE}${c}/${v.slug}.html`) || vandaag}</lastmod><changefreq>yearly</changefreq><priority>0.4</priority></url>`),
  ]),
];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${regels.join('\n')}\n</urlset>\n`);
console.log(`${tegels.length} tegelpagina's, raster met ${recent.length} tegels, sitemap bijgewerkt.`);
