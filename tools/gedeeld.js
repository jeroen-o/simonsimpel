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
const slug = (s) => s.replace(/ß/g, 'ss').replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/^(.{1,80})(-.*)?$/, '$1').replace(/-[^-]*$/, (m, i, heel) => (heel.length < 80 ? m : ''));

function leesVoorbeelden(bestand = 'tegeltjes/voorbeelden.txt') {
  const lijst = [];
  let thema = null;
  for (const regel of fs.readFileSync(path.join(root, bestand), 'utf8').split('\n')) {
    const r = regel.trim();
    if (!r || r.startsWith('#')) continue;
    const m = r.match(/^\[([^\]]+)\]$/);
    if (m) thema = m[1]; else lijst.push({ thema, spreuk: r, slug: slug(r) });
  }
  const dubbel = lijst.map((t) => t.slug).filter((s, i, a) => a.indexOf(s) !== i);
  if (dubbel.length) throw new Error(`Dubbele spreuk of bestandsnaam in ${bestand}: ` + dubbel.join(', '));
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
    quote: t.quote, number: t.number || '', theme: t.theme || '', quotes: t.quotes, format: 'square', showBrand: true, showAvatar: false,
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

// Teksten van de deelpagina per taal. nl is de standaard.
const TALEN = {
  nl: { naam: 'Nederlands', html: 'nl', locale: 'nl_NL', q: ['\u201C', '\u201D'],
    alt: 'Tegeltje met de spreuk:', van: 'van Simon Simpel', ogExtra: 'Elke vrijdag een nieuw tegeltje in je mailbox.',
    deel: 'Deel dit tegeltje', download: 'Download', andere: 'Andere tegeltjes',
    ctaTitel: 'Elke vrijdag een tegeltje', ctaTekst: 'Eén of twee tegeltjes per week in je mailbox. Gratis, zonder poeha.', ctaKnop: 'Schrijf je in', ctaHref: '../index.html#nieuwsbrief',
    voet: [['../index.html', 'SimonSimpel.nl'], ['../archief.html', 'Archief'], ['../tegelmaker.html', 'Tegelmaker'], ['../voorbeelden.html', 'Voorbeeldtegeltjes'], ['../privacy.html', 'Privacy']] },
  en: { naam: 'English', html: 'en', locale: 'en_GB', q: ['\u201C', '\u201D'],
    alt: 'Tile with the saying:', van: 'by Simon Simpel', ogExtra: 'Dutch tile wisdom for the workplace.',
    deel: 'Share this tile', download: 'Download', andere: 'Other tiles',
    ctaTitel: 'Make your own tile', ctaTekst: 'Type your own saying and download it as an image. Free, no account.', ctaKnop: 'Open the tile maker', ctaHref: 'tegelmaker.html',
    voet: [['index.html', 'All English tiles'], ['home.html', 'About Simon Simpel'], ['tegelmaker.html', 'Tile maker'], ['../index.html', 'SimonSimpel.nl (Dutch)'], ['../privacy.html', 'Privacy (Dutch)']] },
  de: { naam: 'Deutsch', html: 'de', locale: 'de_DE', q: ['\u201E', '\u201C'],
    alt: 'Kachel mit dem Spruch:', van: 'von Simon Simpel', ogExtra: 'Niederländische Kachelweisheit fürs Büro.',
    deel: 'Diese Kachel teilen', download: 'Herunterladen', andere: 'Weitere Kacheln',
    ctaTitel: 'Eigene Kachel gestalten', ctaTekst: 'Eigenen Spruch eintippen und als Bild herunterladen. Kostenlos, ohne Konto.', ctaKnop: 'Zum Kachel-Generator', ctaHref: 'tegelmaker.html',
    voet: [['index.html', 'Alle deutschen Kacheln'], ['home.html', 'Über Simon Simpel'], ['tegelmaker.html', 'Kachel-Generator'], ['../index.html', 'SimonSimpel.nl (Niederländisch)'], ['../privacy.html', 'Datenschutz (Niederländisch)']] },
  fr: { naam: 'Français', html: 'fr', locale: 'fr_FR', q: ['\u00AB\u00A0', '\u00A0\u00BB'],
    alt: 'Carreau avec la maxime :', van: 'de Simon Simpel', ogExtra: 'La sagesse néerlandaise sur carreau, pour le bureau.',
    deel: 'Partager ce carreau', download: 'Télécharger', andere: 'Autres carreaux',
    ctaTitel: 'Créez votre propre carreau', ctaTekst: 'Saisissez votre maxime et téléchargez-la en image. Gratuit, sans compte.', ctaKnop: 'Ouvrir le générateur', ctaHref: 'tegelmaker.html',
    voet: [['index.html', 'Tous les carreaux en français'], ['home.html', 'À propos de Simon Simpel'], ['tegelmaker.html', 'Générateur'], ['../index.html', 'SimonSimpel.nl (néerlandais)'], ['../privacy.html', 'Confidentialité (néerlandais)']] },
};

// Deelbare pagina voor één tegel. o: { taal, map, bestand, afbeelding, label, kopje, spreuk, thema, titel, beschrijving,
//   delen (attributen voor de deelknop), datum, terug: {href, tekst}, vorige, volgende: {href, tekst},
//   alternatieven: [{ taal, href }] voor hreflang }
function tegelpagina(o) {
  const t = TALEN[o.taal || 'nl'];
  const url = `${SITE}${o.map}/${o.bestand}.html`;
  const img = `${SITE}${o.map}/${o.afbeelding}`;
  const citaat = `${t.q[0]}${o.spreuk}${t.q[1]}`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Quotation', '@id': url + '#tegeltje', url,
    text: o.spreuk, name: o.label, about: o.thema, inLanguage: t.html, image: img,
    ...(o.datum ? { datePublished: o.datum } : {}),
    creator: { '@type': 'Person', '@id': SITE + '#person', name: 'Simon Simpel', url: SITE },
    isPartOf: { '@id': SITE + '#website' },
  };
  const hreflang = (o.alternatieven || []).map((a) => `<link rel="alternate" hreflang="${a.taal}" href="${a.href}">`).join('\n');
  return `<!DOCTYPE html>
<html lang="${t.html}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(o.titel)}</title>
<meta name="description" content="${esc(o.beschrijving)}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${url}">
${hreflang ? hreflang + '\n' : ''}<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(citaat)}">
<meta property="og:description" content="${esc(`${o.label} ${t.van}. ${t.ogExtra}`)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1080">
<meta property="og:image:height" content="1080">
<meta property="og:image:alt" content="${esc(`${t.alt} ${o.spreuk}`)}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:site_name" content="Simon Simpel">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(citaat)}">
<meta name="twitter:description" content="${esc(`${o.label} ${t.van}.`)}">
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
  <a href="${o.taal && o.taal !== 'nl' ? 'home.html' : '../index.html'}" class="merk"><span>S</span>Simon&nbsp;<em>Simpel</em></a>
  <a href="${o.terug.href}" class="terug">${o.terug.tekst}</a>
</header>
<main>
  <p class="label">${esc(o.kopje)}</p>
  <h1>${esc(citaat)}</h1>
  <img class="tegelbeeld" src="${o.afbeelding}" width="1080" height="1080" alt="${esc(`${t.alt} ${o.spreuk}`)}">
  <div class="acties">
    <button type="button" class="knop vol" data-delen ${o.delen} data-spreuk="${esc(o.spreuk)}">${DEELICOON} ${t.deel}</button>
    <a class="knop" href="${o.afbeelding}" download="simonsimpel-${o.bestand}.png">${t.download}</a>
  </div>
  <nav class="blader" aria-label="${t.andere}">
    <span>${o.vorige ? `<a href="${o.vorige.href}">&larr; ${o.vorige.tekst}</a>` : ''}</span>
    <span>${o.volgende ? `<a href="${o.volgende.href}">${o.volgende.tekst} &rarr;</a>` : ''}</span>
  </nav>
  <section class="mail">
    <h2>${t.ctaTitel}</h2>
    <p>${t.ctaTekst}</p>
    <a class="knop" href="${t.ctaHref}">${t.ctaKnop}</a>
  </section>
</main>
<footer>
  ${t.voet.map(([h, n]) => `<a href="${h}">${n}</a>`).join(' ✦ ')}
</footer>
<script src="../delen.js" defer></script>
</body>
</html>
`;
}

// Bouwt een gewone sitepagina (met menu en footer) uit contact.html als sjabloon.
// o: { bestand, titel, beschrijving, css, inhoud, scripts, ld, kop (extra regels in <head>) }
function sitepagina(o) {
  const url = `${SITE}${o.bestand}`;
  let s = fs.readFileSync(path.join(root, 'contact.html'), 'utf8');
  const vervang = (re, nieuw) => { if (!re.test(s)) throw new Error('Sjabloon contact.html gewijzigd, niet gevonden: ' + re); s = s.replace(re, () => nieuw); };
  vervang(/<title>[\s\S]*?<\/title>/, `<title>${esc(o.titel)}</title>`);
  vervang(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(o.beschrijving)}">`);
  vervang(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(o.titel)}">`);
  vervang(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(o.beschrijving)}">`);
  vervang(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(o.titel)}">`);
  vervang(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(o.beschrijving)}">`);
  s = s.split(`${SITE}contact.html`).join(url);
  s = s.split('<a href="contact.html" class="active">').join('<a href="contact.html">');
  vervang(/\n  \/\* Mobiel: geen overloop/, `${o.css}\n  /* Mobiel: geen overloop`);
  vervang(/<link rel="preload" href="fonts\//, `${o.kop ? o.kop + '\n' : ''}<script type="application/ld+json">\n${JSON.stringify(o.ld)}\n</script>\n\n<link rel="preload" href="fonts/`);
  vervang(/<header class="page-header">[\s\S]*?<\/main>\n\n/, o.inhoud);
  vervang(/<\/body>/, `${o.scripts || ''}</body>`);
  fs.writeFileSync(path.join(root, o.bestand), s);
}

module.exports = { root, SITE, TALEN, esc, themanaam, slug, DEELICOON, leesVoorbeelden, renderTegels, verklein, tegelpagina, sitepagina };
