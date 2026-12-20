// Bouwt voorbeelden.html uit tegeltjes/voorbeelden.txt, met contact.html als sjabloon
// voor kop, menu en footer. Gebruik: node tools/bouw-voorbeelden.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const tegels = [];
let thema = null;
for (const regel of fs.readFileSync(path.join(root, 'tegeltjes/voorbeelden.txt'), 'utf8').split('\n')) {
  const r = regel.trim();
  if (!r || r.startsWith('#')) continue;
  const m = r.match(/^\[(\w+)\]$/);
  if (m) thema = m[1]; else tegels.push({ thema, spreuk: r });
}
// Thema's door elkaar, in vaste volgorde: om en om uit elke lijst.
const perThema = {};
tegels.forEach((t) => (perThema[t.thema] = perThema[t.thema] || []).push(t));
const lijsten = Object.values(perThema);
const gemengd = [];
for (let i = 0; gemengd.length < tegels.length; i++) lijsten.forEach((l) => l[i] && gemengd.push(l[i]));
const naam = (t) => t.charAt(0) + t.slice(1).toLowerCase();

const URL_ = 'https://simonsimpel.nl/voorbeelden.html';
const TITEL = `${tegels.length} voorbeeldtegeltjes over leiderschap, marketing en teambuilding | Simon Simpel`;
const BESCHRIJVING = `${tegels.length} tegeltjeswijsheden van Simon Simpel over leiderschap, marketing en teambuilding. Kies er een, pas hem aan in de tegelmaker en deel hem.`;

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
  .vb a {
    position: relative; display: inline-flex; align-items: center; min-height: 44px; padding: 6px 16px; border-radius: 999px;
    border: 1.5px solid var(--tile-blue); color: var(--tile-blue); font-size: 13px; font-weight: 600; text-decoration: none;
  }
  .vb a:hover { background: var(--tile-blue); color: var(--paper); }
  .vb-slot { text-align: center; margin-top: 50px; color: var(--muted); }
  .vb-slot a { color: var(--tile-blue); font-weight: 600; text-underline-offset: 3px; }
  @media (max-width: 560px) {
    main.voorbeelden { padding: 10px 20px 60px; }
    .vb-grid { grid-template-columns: 1fr; max-width: 340px; margin: 0 auto; }
  }
`;

const kaart = (t) => `      <li class="vb" data-thema="${t.thema}">
        <span class="vb-thema">${naam(t.thema)}</span>
        <blockquote>&ldquo;${esc(t.spreuk)}&rdquo;</blockquote>
        <a href="tegelmaker.html?spreuk=${encodeURIComponent(t.spreuk)}&amp;thema=${t.thema}" aria-label="Maak en deel dit tegeltje: ${esc(t.spreuk)}">Maak &amp; deel</a>
      </li>`;

const inhoud = `<header class="page-header">
  <div class="page-eyebrow">Voorbeeldtegeltjes</div>
  <h1>${tegels.length} tegeltjes om te <em>lenen</em>.</h1>
  <p>Inspiratie nodig voor je teamoverleg, je presentatie of de muur boven het koffieapparaat? Kies een tegeltje, pas het aan in de tegelmaker en deel het.</p>
</header>

<main class="voorbeelden">
  <div class="filter" role="group" aria-label="Filter op thema">
    <button type="button" data-filter="" aria-pressed="true">Alles</button>
${Object.keys(perThema).map((t) => `    <button type="button" data-filter="${t}" aria-pressed="false">${naam(t)}</button>`).join('\n')}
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
})();
</script>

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
s = s.split('<a href="contact.html" class="active">').join('<a href="contact.html">');
vervang(/\n  \/\* Mobiel: geen overloop/, `${css}\n  /* Mobiel: geen overloop`);
vervang(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">/, `<script type="application/ld+json">\n${JSON.stringify(ld)}\n</script>\n\n<link rel="preconnect" href="https://fonts.googleapis.com">`);
vervang(/<header class="page-header">[\s\S]*?<\/main>\n\n/, inhoud);
vervang(/<\/body>/, filterScript);
fs.writeFileSync(path.join(root, 'voorbeelden.html'), s);
console.log(`voorbeelden.html gebouwd met ${tegels.length} tegeltjes.`);
