// Bouwt voorbeelden.html uit tegeltjes/voorbeelden.txt, met contact.html als sjabloon
// voor kop, menu en footer. Gebruik: node tools/bouw-voorbeelden.js
const fs = require('fs');
const path = require('path');
const { root, esc, DEELICOON, leesVoorbeelden, renderTegels, tegelpagina } = require('./gedeeld');
const tegels = leesVoorbeelden();
// Thema's door elkaar, in vaste volgorde: om en om uit elke lijst.
const perThema = {};
tegels.forEach((t) => (perThema[t.thema] = perThema[t.thema] || []).push(t));
const lijsten = Object.values(perThema);
const gemengd = [];
for (let i = 0; gemengd.length < tegels.length; i++) lijsten.forEach((l) => l[i] && gemengd.push(l[i]));
const naam = (t) => t.charAt(0) + t.slice(1).toLowerCase();

const URL_ = 'https://simonsimpel.nl/voorbeelden.html';
const TITEL = `${tegels.length} voorbeeldtegeltjes voor op het werk | Simon Simpel`;
const BESCHRIJVING = `${tegels.length} tegeltjeswijsheden van Simon Simpel over ${Object.keys(perThema).length} thema's, van leiderschap en klanten tot dank je wel en afscheid. Deel er een met één tik of pas hem aan in de tegelmaker.`;

const css = `
  /* VOORBEELDEN */
  main.voorbeelden { max-width: 1300px; margin: 0 auto; padding: 20px 28px 80px; position: relative; z-index: 2; }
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
  .vb-talen { text-align: center; color: var(--muted); font-size: 14px; margin-bottom: 18px; }
  .vb-talen a { display: inline-block; padding: 12px 4px; color: var(--tile-blue); font-weight: 600; text-underline-offset: 3px; }
  .vb-slot { text-align: center; margin-top: 50px; color: var(--muted); }
  .vb-slot a { color: var(--tile-blue); font-weight: 600; text-underline-offset: 3px; }
  @media (max-width: 560px) {
    main.voorbeelden { padding: 10px 20px 60px; }
    .vb-grid { grid-template-columns: 1fr; max-width: 340px; margin: 0 auto; }
  }
`;

const kaart = (t) => `      <li class="vb" data-thema="${esc(t.thema)}">
        <span class="vb-thema">${naam(t.thema)}</span>
        <blockquote><a href="voorbeelden/${t.slug}.html">&ldquo;${esc(t.spreuk)}&rdquo;</a></blockquote>
        <div class="vb-acties">
          <button type="button" data-delen data-pad="voorbeelden/${t.slug}" data-spreuk="${esc(t.spreuk)}" aria-label="Deel dit tegeltje: ${esc(t.spreuk)}">${DEELICOON} Delen</button>
          <a href="tegelmaker.html?spreuk=${encodeURIComponent(t.spreuk)}&amp;thema=${encodeURIComponent(t.thema)}" aria-label="Pas dit tegeltje aan: ${esc(t.spreuk)}">Pas aan</a>
        </div>
      </li>`;

const inhoud = `<header class="page-header">
  <div class="page-eyebrow">Voorbeeldtegeltjes</div>
  <h1>${tegels.length} tegeltjes om te <em>lenen</em>.</h1>
  <p>Inspiratie nodig voor je teamoverleg, je presentatie of de muur boven het koffieapparaat? Deel een tegeltje met één tik, of pas het aan in de tegelmaker.</p>
</header>

<main class="voorbeelden">
  <p class="vb-talen">Ook in het <a href="en/" hreflang="en" lang="en">English</a>, <a href="de/" hreflang="de" lang="de">Deutsch</a> en <a href="fr/" hreflang="fr" lang="fr">Français</a>.</p>
  <div class="filter" role="group" aria-label="Filter op thema">
    <button type="button" data-filter="" aria-pressed="true">Alles</button>
${Object.keys(perThema).map((t) => `    <button type="button" data-filter="${esc(t)}" aria-pressed="false">${naam(t)}</button>`).join('\n')}
  </div>
  <p class="teller" id="teller" aria-live="polite">${tegels.length} tegeltjes</p>
  <ul class="vb-grid">
${gemengd.map(kaart).join('\n')}
  </ul>
  <p class="vb-slot">
    Zelf een betere? <a href="tegelmaker.html">Maak je eigen tegeltje</a> en deel het bij Simon Simpel op
    <a href="https://www.facebook.com/profile.php?id=61577144241002" target="_blank" rel="noopener">Facebook</a> of
    <a href="https://www.instagram.com/simonsimpel2000/" target="_blank" rel="noopener">Instagram</a>.
  </p>
</main>

`;

const filterScript = `<script>
(function () {
  var knoppen = document.querySelectorAll('.filter button');
  var kaarten = document.querySelectorAll('.vb');
  var teller = document.getElementById('teller');
  knoppen.forEach(function (k) {
    k.addEventListener('click', function () {
      var f = k.getAttribute('data-filter'), n = 0;
      knoppen.forEach(function (b) { b.setAttribute('aria-pressed', b === k); });
      kaarten.forEach(function (c) { var toon = !f || c.getAttribute('data-thema') === f; c.hidden = !toon; if (toon) n++; });
      teller.textContent = n + ' tegeltjes';
    });
  });
  var gekozen = (new URLSearchParams(location.search).get('thema') || '').toUpperCase();
  knoppen.forEach(function (k) { if (gekozen && k.getAttribute('data-filter') === gekozen) k.click(); });
})();
</script>
<script src="delen.js" defer></script>

</body>`;

const ld = {
  '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': URL_ + '#pagina', url: URL_,
  name: TITEL, description: BESCHRIJVING, inLanguage: 'nl-NL',
  isPartOf: { '@id': 'https://simonsimpel.nl/#website' }, author: { '@id': 'https://simonsimpel.nl/#person' },
  mainEntity: { '@type': 'ItemList', numberOfItems: tegels.length,
    itemListElement: gemengd.map((t, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Quotation', text: t.spreuk, about: naam(t.thema), inLanguage: 'nl-NL' } })) },
};

let s = fs.readFileSync(path.join(root, 'contact.html'), 'utf8');
const vervang = (re, nieuw) => { if (!re.test(s)) throw new Error('Sjabloon gewijzigd, niet gevonden: ' + re); s = s.replace(re, () => nieuw); };
vervang(/<title>[\s\S]*?<\/title>/, `<title>${esc(TITEL)}</title>`);
vervang(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(BESCHRIJVING)}">`);
vervang(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(TITEL)}">`);
vervang(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(BESCHRIJVING)}">`);
vervang(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(TITEL)}">`);
vervang(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(BESCHRIJVING)}">`);
s = s.split('https://simonsimpel.nl/contact.html').join(URL_);
vervang(/(<link rel="canonical" href="[^"]*">)/, `<link rel="canonical" href="${URL_}">\n<link rel="alternate" hreflang="nl" href="${URL_}">\n<link rel="alternate" hreflang="en" href="https://simonsimpel.nl/en/">\n<link rel="alternate" hreflang="de" href="https://simonsimpel.nl/de/">\n<link rel="alternate" hreflang="fr" href="https://simonsimpel.nl/fr/">`);
s = s.split('<a href="contact.html" class="active">').join('<a href="contact.html">');
vervang(/\n  \/\* Mobiel: geen overloop/, `${css}\n  /* Mobiel: geen overloop`);
vervang(/<link rel="preload" href="fonts\//, `<script type="application/ld+json">\n${JSON.stringify(ld)}\n</script>\n\n<link rel="preload" href="fonts/`);
vervang(/<header class="page-header">[\s\S]*?<\/main>\n\n/, inhoud);
vervang(/<\/body>/, filterScript);
fs.writeFileSync(path.join(root, 'voorbeelden.html'), s);

// Deelbare pagina en afbeelding per voorbeeldtegel; wat niet meer in de lijst staat, wordt opgeruimd.
const map = path.join(root, 'voorbeelden');
fs.mkdirSync(map, { recursive: true });
const geldig = new Set(tegels.flatMap((t) => [`${t.slug}.html`, `${t.slug}.png`]));
fs.readdirSync(map).filter((f) => !geldig.has(f)).forEach((f) => fs.unlinkSync(path.join(map, f)));
gemengd.forEach((t, i) => {
  const vorige = gemengd[i - 1], volgende = gemengd[i + 1];
  fs.writeFileSync(path.join(map, `${t.slug}.html`), tegelpagina({
    map: 'voorbeelden', bestand: t.slug, afbeelding: `${t.slug}.png`, spreuk: t.spreuk, thema: naam(t.thema),
    label: `Tegeltje over ${naam(t.thema).toLowerCase()}`, kopje: `Voorbeeldtegeltje ✦ ${naam(t.thema)}`,
    titel: `“${t.spreuk}” — tegeltje over ${naam(t.thema).toLowerCase()} | Simon Simpel`,
    beschrijving: `Tegeltjeswijsheid van Simon Simpel over ${naam(t.thema).toLowerCase()}: “${t.spreuk}”`,
    delen: `data-pad="voorbeelden/${t.slug}"`,
    terug: { href: '../voorbeelden.html', tekst: 'Alle voorbeelden' },
    vorige: vorige && { href: `${vorige.slug}.html`, tekst: 'Vorige' },
    volgende: volgende && { href: `${volgende.slug}.html`, tekst: 'Volgende' },
  }));
});
const ontbreekt = tegels.filter((t) => !fs.existsSync(path.join(map, `${t.slug}.png`)));
renderTegels(ontbreekt.map((t) => ({ bestand: path.join(map, `${t.slug}.png`), quote: t.spreuk, theme: t.thema })))
  .then(() => console.log(`voorbeelden.html en ${tegels.length} deelpagina's gebouwd, ${ontbreekt.length} nieuwe afbeeldingen.`));
