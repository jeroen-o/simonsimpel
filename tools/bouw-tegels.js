// Bouwt alles wat van tegeltjes/tegels.json afhangt:
//  - tegeltjes/<nr>.html  (deelbare pagina per tegeltje, met eigen deelafbeelding)
//  - het raster 'Recente tegeltjes' in index.html (de zes nieuwste) en de ItemList in de JSON-LD
//  - sitemap.xml
// Gebruik: eerst `node tools/maak-tegels.js` (PNG's), daarna `node tools/bouw-tegels.js`.
const fs = require('fs');
const path = require('path');
const { root, SITE, esc, slug, DEELICOON, leesVoorbeelden, tegelpagina, sitepagina } = require('./gedeeld');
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
    terug: { href: '../archief.html', tekst: 'Alle tegeltjes' },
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

// ---------- 1b. Archief met alle genummerde tegeltjes ----------
{
  const themas = [...new Set(tegels.map((t) => t.thema))].sort((a, b) => a.localeCompare(b, 'nl'));
  const titel = `Alle ${tegels.length} tegeltjes van Simon Simpel — het archief`;
  const beschrijving = `Het archief met alle genummerde tegeltjes van Simon Simpel, van № ${tegels[tegels.length - 1].nummer} tot № ${tegels[0].nummer}. Filter op thema en deel een tegeltje met één tik.`;
  const css = `
  /* ARCHIEF */
  main.archief { max-width: 1300px; margin: 0 auto; padding: 20px 28px 80px; position: relative; z-index: 2; }
  .filter { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-bottom: 14px; }
  .filter button {
    min-height: 44px; padding: 8px 20px; border-radius: 999px; cursor: pointer;
    border: 1.5px solid var(--tile-blue); background: transparent; color: var(--tile-blue);
    font: 600 15px 'Manrope', system-ui, sans-serif;
  }
  .filter button[aria-pressed="true"] { background: var(--tile-blue); color: var(--paper); }
  .teller { text-align: center; color: var(--muted); font-size: 14px; margin-bottom: 28px; }
  .vb-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 22px; list-style: none; }
  .vb {
    position: relative; aspect-ratio: 1 / 1; padding: 30px 26px 26px;
    display: flex; flex-direction: column; justify-content: space-between; align-items: center; text-align: center;
    background: linear-gradient(155deg, #fbfaf3 0%, #efe5c8 100%); border-radius: 8px;
    box-shadow: 0 1px 0 #fff inset, 0 14px 28px -14px rgba(28,58,110,0.3), 0 6px 12px -6px rgba(28,58,110,0.15);
  }
  .vb::before { content: ''; position: absolute; inset: 10px; border: 1.5px solid var(--tile-blue); border-radius: 4px; pointer-events: none; }
  .vb[hidden] { display: none; }
  .vb-thema { font-size: 10px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: var(--tile-blue); opacity: 0.7; }
  .vb blockquote { font-family: 'Fraunces', serif; font-style: italic; font-size: 18px; line-height: 1.3; color: var(--tile-blue-dk); letter-spacing: -0.01em; }
  .vb blockquote a { color: inherit; text-decoration: none; position: relative; }
  .vb blockquote a:hover { text-decoration: underline; text-underline-offset: 3px; }
  .vb-acties { position: relative; display: flex; gap: 8px; justify-content: center; }
  .vb-acties a, .vb-acties button {
    display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 6px 14px; border-radius: 999px; cursor: pointer;
    border: 1.5px solid var(--tile-blue); background: transparent; color: var(--tile-blue);
    font: 600 13px 'Manrope', system-ui, sans-serif; text-decoration: none;
  }
  .vb-acties button { background: var(--tile-blue); color: var(--paper); }
  .vb-acties a:hover { background: var(--tile-blue); color: var(--paper); }
  .vb-slot { text-align: center; margin-top: 50px; color: var(--muted); }
  .vb-slot a { color: var(--tile-blue); font-weight: 600; text-underline-offset: 3px; }
  @media (max-width: 560px) {
    main.archief { padding: 10px 20px 60px; }
    .vb-grid { grid-template-columns: 1fr; max-width: 340px; margin: 0 auto; }
  }
`;
  const inhoud = `<header class="page-header">
  <div class="page-eyebrow">Het archief</div>
  <h1>Alle tegeltjes <em>op een rij</em>.</h1>
  <p>Elk genummerd tegeltje dat Simon op tafel legde, het nieuwste bovenaan. Tik op een tegeltje om het te bekijken of te delen.</p>
</header>

<main class="archief">
  <div class="filter" role="group" aria-label="Filter op thema">
    <button type="button" data-filter="" aria-pressed="true">Alles</button>
${themas.map((t) => `    <button type="button" data-filter="${esc(t)}" aria-pressed="false">${esc(t.charAt(0) + t.slice(1).toLowerCase())}</button>`).join('\n')}
  </div>
  <p class="teller" id="teller" aria-live="polite">${tegels.length} tegeltjes</p>
  <ul class="vb-grid">
${tegels.map((t) => `    <li class="vb" data-thema="${esc(t.thema)}">
      <span class="vb-thema">№ ${t.nummer} ✦ ${esc(thema(t))}</span>
      <blockquote><a href="tegeltjes/${naam(t)}.html">&ldquo;${esc(t.spreuk)}&rdquo;</a></blockquote>
      <div class="vb-acties">
        <button type="button" data-delen ${delen(t)} data-spreuk="${esc(t.spreuk)}" aria-label="Deel tegeltje ${t.nummer}">${DEELICOON} Delen</button>
        <a href="tegeltjes/${naam(t)}.html" aria-label="Bekijk tegeltje ${t.nummer}">Bekijk</a>
      </div>
    </li>`).join('\n')}
  </ul>
  <p class="vb-slot">
    Meer lezen? Bekijk de <a href="voorbeelden.html">voorbeeldtegeltjes</a> of krijg elke vrijdag een nieuw tegeltje via de <a href="index.html#nieuwsbrief">vrijdagmail</a>.
  </p>
</main>

`;
  const scripts = `<script>
(function () {
  var knoppen = document.querySelectorAll('.filter button'), kaarten = document.querySelectorAll('.vb'), teller = document.getElementById('teller');
  knoppen.forEach(function (k) {
    k.addEventListener('click', function () {
      var f = k.getAttribute('data-filter'), n = 0;
      knoppen.forEach(function (b) { b.setAttribute('aria-pressed', b === k); });
      kaarten.forEach(function (c) { var toon = !f || c.getAttribute('data-thema') === f; c.hidden = !toon; if (toon) n++; });
      teller.textContent = n + (n === 1 ? ' tegeltje' : ' tegeltjes');
    });
  });
})();
</script>
<script src="delen.js" defer></script>

`;
  const url = `${SITE}archief.html`;
  sitepagina({ bestand: 'archief.html', titel, beschrijving, css, inhoud, scripts, ld: {
    '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': url + '#pagina', url, name: titel, description: beschrijving, inLanguage: 'nl-NL',
    isPartOf: { '@id': SITE + '#website' }, author: { '@id': SITE + '#person' },
    mainEntity: { '@type': 'ItemList', numberOfItems: tegels.length, itemListOrder: 'https://schema.org/ItemListOrderDescending',
      itemListElement: tegels.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}tegeltjes/${naam(t)}.html`,
        item: { '@type': 'Quotation', '@id': `${SITE}tegeltjes/${naam(t)}.html#tegeltje`, text: t.spreuk, about: thema(t), position: t.nummer, inLanguage: 'nl-NL', creator: { '@id': SITE + '#person' } } })) },
  } });
}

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
const vast = [['', 'weekly', '1.0'], ['tegelmaker.html', 'monthly', '0.8'], ['archief.html', 'weekly', '0.8'], ['voorbeelden.html', 'monthly', '0.7'], ['contact.html', 'yearly', '0.5'], ['privacy.html', 'yearly', '0.3']];
const oudeSitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const oudeDatum = (loc) => (oudeSitemap.match(new RegExp(`<loc>${loc.replace(/[.]/g, '\\.')}</loc><lastmod>([^<]+)`)) || [])[1];
const regels = [
  ...vast.map(([p, f, pr]) => `  <url><loc>${SITE}${p}</loc><lastmod>${p === '' ? vandaag : (oudeDatum(SITE + p) || vandaag)}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`),
  ...tegels.map((t) => `  <url><loc>${SITE}tegeltjes/${naam(t)}.html</loc><lastmod>${t.datum || oudeDatum(`${SITE}tegeltjes/${naam(t)}.html`) || vandaag}</lastmod><changefreq>yearly</changefreq><priority>0.6</priority></url>`),
  ...leesVoorbeelden().map((v) => `  <url><loc>${SITE}voorbeelden/${v.slug}.html</loc><lastmod>${oudeDatum(`${SITE}voorbeelden/${v.slug}.html`) || vandaag}</lastmod><changefreq>yearly</changefreq><priority>0.4</priority></url>`),
  ...['en', 'de', 'fr'].filter((c) => fs.existsSync(path.join(root, `tegeltjes/voorbeelden.${c}.txt`))).flatMap((c) => [
    ...['home.html', 'tegelmaker.html'].map((p) => `  <url><loc>${SITE}${c}/${p}</loc><lastmod>${vandaag}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`),
    `  <url><loc>${SITE}${c}/</loc><lastmod>${oudeDatum(`${SITE}${c}/`) || vandaag}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`,
    ...leesVoorbeelden(`tegeltjes/voorbeelden.${c}.txt`).map((v) => `  <url><loc>${SITE}${c}/${v.slug}.html</loc><lastmod>${oudeDatum(`${SITE}${c}/${v.slug}.html`) || vandaag}</lastmod><changefreq>yearly</changefreq><priority>0.4</priority></url>`),
  ]),
];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${regels.join('\n')}\n</urlset>\n`);
// Vertaalde homepage en tegelmaker volgen de Nederlandse bron
require('./bouw-vertaald').bouw();
console.log(`${tegels.length} tegelpagina's, archief, raster met ${recent.length} tegels, sitemap bijgewerkt.`);
