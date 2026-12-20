// Bouwt alles wat van tegeltjes/tegels.json afhangt:
//  - tegeltjes/<nr>.html  (deelbare pagina per tegeltje, met eigen deelafbeelding)
//  - het raster 'Recente tegeltjes' in index.html (de zes nieuwste) en de ItemList in de JSON-LD
//  - sitemap.xml
// Gebruik: eerst `node tools/maak-tegels.js` (PNG's), daarna `node tools/bouw-tegels.js`.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const SITE = 'https://simonsimpel.nl/';
const vandaag = new Date().toISOString().slice(0, 10);
const tegels = JSON.parse(fs.readFileSync(path.join(root, 'tegeltjes/tegels.json'), 'utf8'))
  .sort((a, b) => b.nummer - a.nummer);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const thema = (t) => t.thema.charAt(0) + t.thema.slice(1).toLowerCase();
const png = (t) => `simonsimpel-nr${t.nummer}-square-1080x1080.png`;
const DEELICOON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';

for (const t of tegels) {
  if (!fs.existsSync(path.join(root, 'tegeltjes', png(t)))) throw new Error(`PNG ontbreekt voor tegel ${t.nummer}: draai eerst tools/maak-tegels.js`);
}

// ---------- 1. Pagina per tegeltje ----------
const pagina = (t, i) => {
  const url = `${SITE}tegeltjes/${t.nummer}.html`;
  const img = `${SITE}tegeltjes/${png(t)}`;
  const titel = `“${t.spreuk}” — Tegeltje № ${t.nummer} | Simon Simpel`;
  const beschrijving = `Tegeltje № ${t.nummer} van Simon Simpel over ${thema(t).toLowerCase()}: “${t.spreuk}”`;
  const nieuwer = tegels[i - 1], ouder = tegels[i + 1];
  const ld = {
    '@context': 'https://schema.org', '@type': 'Quotation', '@id': url + '#tegeltje', url,
    text: t.spreuk, name: `Tegeltje № ${t.nummer}`, about: thema(t), inLanguage: 'nl-NL', image: img,
    ...(t.datum ? { datePublished: t.datum } : {}),
    creator: { '@type': 'Person', '@id': SITE + '#person', name: 'Simon Simpel', url: SITE },
    isPartOf: { '@id': SITE + '#website' },
  };
  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(titel)}</title>
<meta name="description" content="${esc(beschrijving)}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(`“${t.spreuk}”`)}">
<meta property="og:description" content="${esc(`Tegeltje № ${t.nummer} van Simon Simpel. Elke vrijdag een nieuw tegeltje in je mailbox.`)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1080">
<meta property="og:image:height" content="1080">
<meta property="og:image:alt" content="${esc(`Tegeltje met de spreuk: ${t.spreuk}`)}">
<meta property="og:locale" content="nl_NL">
<meta property="og:site_name" content="Simon Simpel">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(`“${t.spreuk}”`)}">
<meta name="twitter:description" content="${esc(`Tegeltje № ${t.nummer} van Simon Simpel.`)}">
<meta name="twitter:image" content="${img}">
<link rel="icon" type="image/svg+xml" href="../favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="../favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png">
<meta name="theme-color" content="#1c3a6e">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
  body { font-family: 'Manrope', system-ui, sans-serif; background: #f4ecd8; color: #1a1a1a; line-height: 1.6; }
  a { color: #1c3a6e; }
  .kop { display: flex; justify-content: space-between; align-items: center; gap: 12px; max-width: 760px; margin: 0 auto; padding: 16px 20px; }
  .merk { display: flex; align-items: center; gap: 12px; min-height: 44px; text-decoration: none; color: #1a1a1a; font-family: 'Fraunces', Georgia, serif; font-size: 22px; font-weight: 600; }
  .merk span { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 8px; background: #1c3a6e; color: #faf6ec; font-weight: 700; }
  .merk em { color: #1c3a6e; }
  .terug { display: inline-flex; align-items: center; min-height: 44px; font-weight: 600; font-size: 15px; }
  main { max-width: 760px; margin: 0 auto; padding: 8px 20px 56px; text-align: center; }
  .label { font-size: 12px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #1c3a6e; }
  h1 { font-family: 'Fraunces', Georgia, serif; font-style: italic; font-weight: 400; font-size: clamp(26px, 5vw, 40px); line-height: 1.2; color: #14284e; margin: 10px 0 24px; overflow-wrap: break-word; }
  .tegelbeeld { display: block; width: 100%; max-width: 520px; height: auto; margin: 0 auto; border-radius: 8px; box-shadow: 0 14px 28px -14px rgba(28,58,110,.35), 0 6px 12px -6px rgba(28,58,110,.18); }
  .acties { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin: 28px 0 0; }
  .knop { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 10px 24px; border-radius: 999px; border: 1.5px solid #1c3a6e; background: transparent; color: #1c3a6e; font: 600 16px 'Manrope', system-ui, sans-serif; text-decoration: none; cursor: pointer; }
  .knop.vol { background: #1c3a6e; color: #faf6ec; }
  .blader { display: flex; justify-content: space-between; gap: 12px; max-width: 520px; margin: 28px auto 0; font-weight: 600; font-size: 15px; }
  .blader a { display: inline-flex; align-items: center; min-height: 44px; }
  .mail { margin: 40px auto 0; max-width: 520px; padding: 24px; border-radius: 16px; background: #1c3a6e; color: #faf6ec; }
  .mail h2 { font-family: 'Fraunces', Georgia, serif; font-weight: 500; font-size: 24px; margin-bottom: 6px; }
  .mail p { opacity: 0.9; margin-bottom: 16px; }
  .mail .knop { background: #faf6ec; color: #14284e; border-color: #faf6ec; }
  footer { text-align: center; font-size: 14px; color: #5a5a5a; padding: 0 20px 40px; }
  footer a { display: inline-block; padding: 12px 8px; }
</style>
</head>
<body>
<header class="kop">
  <a href="../index.html" class="merk"><span>S</span>Simon&nbsp;<em>Simpel</em></a>
  <a href="../index.html#tegeltjes" class="terug">Alle tegeltjes</a>
</header>
<main>
  <p class="label">№ ${t.nummer} ✦ ${thema(t)}</p>
  <h1>&ldquo;${esc(t.spreuk)}&rdquo;</h1>
  <img class="tegelbeeld" src="${png(t)}" width="1080" height="1080" alt="${esc(`Tegeltje № ${t.nummer} met de spreuk: ${t.spreuk}`)}">
  <div class="acties">
    <button type="button" class="knop vol" data-delen data-nr="${t.nummer}" data-spreuk="${esc(t.spreuk)}">${DEELICOON} Deel dit tegeltje</button>
    <a class="knop" href="${png(t)}" download="simonsimpel-tegeltje-${t.nummer}.png">Download</a>
  </div>
  <nav class="blader" aria-label="Andere tegeltjes">
    <span>${ouder ? `<a href="${ouder.nummer}.html">&larr; № ${ouder.nummer}</a>` : ''}</span>
    <span>${nieuwer ? `<a href="${nieuwer.nummer}.html">№ ${nieuwer.nummer} &rarr;</a>` : ''}</span>
  </nav>
  <section class="mail">
    <h2>Elke vrijdag een tegeltje</h2>
    <p>Eén of twee tegeltjes per week in je mailbox. Gratis, zonder poeha.</p>
    <a class="knop" href="../index.html#nieuwsbrief">Schrijf je in</a>
  </section>
</main>
<footer>
  <a href="../index.html">SimonSimpel.nl</a> ✦ <a href="../tegelmaker.html">Tegelmaker</a> ✦ <a href="../voorbeelden.html">Voorbeeldtegeltjes</a> ✦ <a href="../privacy.html">Privacy</a>
</footer>
<script src="../delen.js" defer></script>
</body>
</html>
`;
};
tegels.forEach((t, i) => fs.writeFileSync(path.join(root, 'tegeltjes', `${t.nummer}.html`), pagina(t, i)));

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
          <button type="button" data-delen data-nr="${t.nummer}" data-spreuk="${esc(t.spreuk)}" aria-label="Deel tegeltje ${t.nummer}">${DEELICOON} Delen</button>
          <a href="tegeltjes/${t.nummer}.html" aria-label="Bekijk tegeltje ${t.nummer}">Bekijk</a>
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
      '@type': 'ListItem', position: i + 1, url: `${SITE}tegeltjes/${t.nummer}.html`,
      item: { '@type': 'Quotation', '@id': `${SITE}tegeltjes/${t.nummer}.html#tegeltje`, url: `${SITE}tegeltjes/${t.nummer}.html`, text: t.spreuk, about: thema(t), inLanguage: 'nl-NL', creator: { '@id': SITE + '#person' } },
    }));
  }
}
index = index.replace(ldm[1], () => JSON.stringify(ld, null, 2));
fs.writeFileSync(path.join(root, 'index.html'), index);

// ---------- 3. Sitemap ----------
const vast = [['', 'weekly', '1.0'], ['tegelmaker.html', 'monthly', '0.8'], ['voorbeelden.html', 'monthly', '0.7'], ['contact.html', 'yearly', '0.5'], ['privacy.html', 'yearly', '0.3']];
const oudeSitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const oudeDatum = (loc) => (oudeSitemap.match(new RegExp(`<loc>${loc.replace(/[.]/g, '\\.')}</loc><lastmod>([^<]+)`)) || [])[1];
const regels = [
  ...vast.map(([p, f, pr]) => `  <url><loc>${SITE}${p}</loc><lastmod>${p === '' ? vandaag : (oudeDatum(SITE + p) || vandaag)}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`),
  ...tegels.map((t) => `  <url><loc>${SITE}tegeltjes/${t.nummer}.html</loc><lastmod>${t.datum || oudeDatum(`${SITE}tegeltjes/${t.nummer}.html`) || vandaag}</lastmod><changefreq>yearly</changefreq><priority>0.6</priority></url>`),
];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${regels.join('\n')}\n</urlset>\n`);
console.log(`${tegels.length} tegelpagina's, raster met ${recent.length} tegels, sitemap bijgewerkt.`);
