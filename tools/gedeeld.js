// Gedeelde onderdelen voor de bouwscripts: voorbeeldspreuken inlezen, PNG's renderen
// en verkleinen, en het sjabloon van een deelbare tegelpagina.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const SITE = 'https://simonsimpel.nl/';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const themanaam = (t) => t.charAt(0) + t.slice(1).toLowerCase();
const DEELICOON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';

// Vaste, leesbare bestandsnaam per spreuk: verandert niet als de volgorde in de lijst wijzigt.
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/^(.{1,80})(-.*)?$/, '$1').replace(/-[^-]*$/, (m, i, heel) => (heel.length < 80 ? m : ''));

function leesVoorbeelden() {
  const lijst = [];
  let thema = null;
  for (const regel of fs.readFileSync(path.join(root, 'tegeltjes/voorbeelden.txt'), 'utf8').split('\n')) {
    const r = regel.trim();
    if (!r || r.startsWith('#')) continue;
    const m = r.match(/^\[([^\]]+)\]$/);
    if (m) thema = m[1]; else lijst.push({ thema, spreuk: r, slug: slug(r) });
  }
  const dubbel = lijst.map((t) => t.slug).filter((s, i, a) => a.indexOf(s) !== i);
  if (dubbel.length) throw new Error('Dubbele spreuk of bestandsnaam in voorbeelden.txt: ' + dubbel.join(', '));
  return lijst;
}

// Rendert tegels met de tekenlogica van tegelmaker.html. taken: [{ bestand, quote, number, theme }]
async function renderTegels(taken) {
  if (!taken.length) return;
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(root, 'tegelmaker.html'), { waitUntil: 'domcontentloaded' });
  const svgs = await page.evaluate((lijst) => lijst.map((t) => buildSVG({
    quote: t.quote, number: t.number || '', theme: t.theme || '', format: 'square', showBrand: true, showAvatar: false,
  })), taken);
  for (let i = 0; i < taken.length; i++) {
    await page.setContent(`<body style="margin:0">${svgs[i]}</body>`);
    fs.mkdirSync(path.dirname(taken[i].bestand), { recursive: true });
    await page.locator('svg').screenshot({ path: taken[i].bestand });
  }
  await browser.close();
  verklein(taken.map((t) => t.bestand));
}

function verklein(bestanden) {
  for (let i = 0; i < bestanden.length; i += 50) {
    try { execFileSync('python3', [path.join(__dirname, 'comprimeer.py'), ...bestanden.slice(i, i + 50)]); }
    catch (e) { console.warn('Verkleinen overgeslagen (python3 met Pillow nodig):', e.message.split('\n')[0]); return; }
  }
}

// Deelbare pagina voor één tegel. o: { map, bestand, afbeelding, label, spreuk, titel, beschrijving,
//   delen (attributen voor de deelknop), datum, terug: {href, tekst}, vorige, volgende: {href, tekst} }
function tegelpagina(o) {
  const url = `${SITE}${o.map}/${o.bestand}.html`;
  const img = `${SITE}${o.map}/${o.afbeelding}`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Quotation', '@id': url + '#tegeltje', url,
    text: o.spreuk, name: o.label, about: o.thema, inLanguage: 'nl-NL', image: img,
    ...(o.datum ? { datePublished: o.datum } : {}),
    creator: { '@type': 'Person', '@id': SITE + '#person', name: 'Simon Simpel', url: SITE },
    isPartOf: { '@id': SITE + '#website' },
  };
  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(o.titel)}</title>
<meta name="description" content="${esc(o.beschrijving)}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(`“${o.spreuk}”`)}">
<meta property="og:description" content="${esc(`${o.label} van Simon Simpel. Elke vrijdag een nieuw tegeltje in je mailbox.`)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1080">
<meta property="og:image:height" content="1080">
<meta property="og:image:alt" content="${esc(`Tegeltje met de spreuk: ${o.spreuk}`)}">
<meta property="og:locale" content="nl_NL">
<meta property="og:site_name" content="Simon Simpel">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(`“${o.spreuk}”`)}">
<meta name="twitter:description" content="${esc(`${o.label} van Simon Simpel.`)}">
<meta name="twitter:image" content="${img}">
<link rel="icon" type="image/svg+xml" href="../favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="../favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png">
<meta name="theme-color" content="#1c3a6e">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
<link rel="preload" href="../fonts/manrope-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../tegelpagina.css">
</head>
<body>
<header class="kop">
  <a href="../index.html" class="merk"><span>S</span>Simon&nbsp;<em>Simpel</em></a>
  <a href="${o.terug.href}" class="terug">${o.terug.tekst}</a>
</header>
<main>
  <p class="label">${esc(o.kopje)}</p>
  <h1>&ldquo;${esc(o.spreuk)}&rdquo;</h1>
  <img class="tegelbeeld" src="${o.afbeelding}" width="1080" height="1080" alt="${esc(`Tegeltje met de spreuk: ${o.spreuk}`)}">
  <div class="acties">
    <button type="button" class="knop vol" data-delen ${o.delen} data-spreuk="${esc(o.spreuk)}">${DEELICOON} Deel dit tegeltje</button>
    <a class="knop" href="${o.afbeelding}" download="simonsimpel-tegeltje-${o.bestand}.png">Download</a>
  </div>
  <nav class="blader" aria-label="Andere tegeltjes">
    <span>${o.vorige ? `<a href="${o.vorige.href}">&larr; ${o.vorige.tekst}</a>` : ''}</span>
    <span>${o.volgende ? `<a href="${o.volgende.href}">${o.volgende.tekst} &rarr;</a>` : ''}</span>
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
}

module.exports = { root, SITE, esc, themanaam, slug, DEELICOON, leesVoorbeelden, renderTegels, verklein, tegelpagina };
