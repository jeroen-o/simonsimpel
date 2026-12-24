// Bouwt de homepage en de tegelmaker in het Engels, Duits en Frans uit de Nederlandse pagina's:
//   <taal>/home.html en <taal>/tegelmaker.html, met de teksten uit tools/vertaling.js.
// De Nederlandse index.html en tegelmaker.html zijn de bron; pas alleen die en vertaling.js aan.
// Gebruik: node tools/bouw-vertaald.js   (tools/bouw-tegels.js roept dit ook aan)
const fs = require('fs');
const path = require('path');
const { root, SITE, TALEN, esc, DEELICOON, leesVoorbeelden } = require('./gedeeld');
const { THEMAS, UI, TEKST } = require('./vertaling');

const CODES = ['en', 'de', 'fr'];
const PAGINAS = { 'index.html': 'home.html', 'tegelmaker.html': 'tegelmaker.html' };
const rx = (s) => new RegExp(s.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'g');
// De zes tegels op de vertaalde homepage: de eerste van zes thema's
const UITGELICHT = ['LEIDERSCHAP', 'MARKETING', 'TEAMBUILDING', 'KLANT', 'VERGADEREN', 'AFSCHEID'];

function schakelaar(taal, doel) {
  const nl = doel === 'home.html' ? 'index.html' : doel;
  const naarNl = taal === 'nl' ? null : `../${nl}`;
  const items = [['nl', naarNl], ...CODES.map((c) => [c, taal === 'nl' ? `${c}/${doel}` : (c === taal ? null : `../${c}/${doel}`)])];
  const label = taal === 'nl' ? 'Taal' : UI[taal].taal;
  return `<span class="taal-switch" aria-label="${label}">${items.map(([c, h]) => (h ? `<a href="${h}" hreflang="${c}" lang="${c}">${c.toUpperCase()}</a>` : `<span aria-current="page">${c.toUpperCase()}</span>`)).join('')}</span>`;
}

function bouw() {
  const gebruikt = new Set();
  const bron = Object.fromEntries(Object.keys(PAGINAS).map((f) => [f, fs.readFileSync(path.join(root, f), 'utf8')]));
  const meldingen = [];

  for (const taal of CODES) {
    const ti = CODES.indexOf(taal);
    const t = TALEN[taal], u = UI[taal];
    const tegels = leesVoorbeelden(`tegeltjes/voorbeelden.${taal}.txt`);
    const themaNaam = (nl) => (THEMAS[nl] || [])[ti];

    for (const [bestand, doel] of Object.entries(PAGINAS)) {
      let s = bron[bestand];
      const url = `${SITE}${taal}/${doel}`;

      // Stijlblok apart houden: daar wordt niets vertaald
      const a = s.indexOf('<style>'), b = s.indexOf('</style>') + 8;
      const stijl = s.slice(a, b);
      s = s.slice(0, a) + '\u0000STIJL\u0000' + s.slice(b);

      // Kop: taal, adressen, gestructureerde data
      s = s.replace('<html lang="nl">', `<html lang="${t.html}">`);
      s = s.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
      s = s.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
      s = s.replace('content="nl_NL"', `content="${t.locale}"`);
      const nlUrl = SITE + (bestand === 'index.html' ? '' : bestand);
      s = s.replace(/<!-- HREFLANG:START -->[\s\S]*?<!-- HREFLANG:END -->/, [`<link rel="alternate" hreflang="nl" href="${nlUrl}">`,
        ...CODES.map((c) => `<link rel="alternate" hreflang="${c}" href="${SITE}${c}/${doel}">`), `<link rel="alternate" hreflang="x-default" href="${nlUrl}">`].join('\n'));
      s = s.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '\u0000LD\u0000');

      // Verwijzingen: gewone bestanden staan een map hoger, de vertaalde pagina's in dezelfde map
      s = s.replace(/\b(href|src)="(?!https?:|mailto:|#|\.\.\/|data:)([^"#?]+)([^"]*)"/g, (m, attr, pad, rest) => {
        if (pad === 'index.html') return `${attr}="home.html${rest}"`;
        if (pad === 'tegelmaker.html') return `${attr}="tegelmaker.html${rest}"`;
        if (pad === 'voorbeelden.html') {
          const th = (rest.match(/thema=([^&"]+)/) || [])[1];
          const naam = th && themaNaam(decodeURIComponent(th));
          return `${attr}="index.html${naam ? '?thema=' + encodeURIComponent(naam) : ''}"`;
        }
        return `${attr}="../${pad}${rest}"`;
      });

      // Thema's: keuzelijst van de tegelmaker, koppen en snelkoppelingen op de homepage
      s = s.replace(/<option value="([^"]+)"( selected)?>[^<]*<\/option>/g, (m, v, sel) => {
        const naam = themaNaam(v.replace(/&#39;|&apos;/g, "'"));
        return naam ? `<option value="${esc(naam.toUpperCase())}"${sel || ''}>${esc(naam)}</option>` : m;
      });
      for (const [nl, namen] of Object.entries(THEMAS)) {
        const zichtbaar = nl.charAt(0) + nl.slice(1).toLowerCase();
        s = s.replace(rx(`<h3>${zichtbaar}</h3>`), `<h3>${esc(namen[ti])}</h3>`);
        s = s.replace(new RegExp(`(<a href="index\\.html\\?thema=[^"]*">)${zichtbaar.replace(/'/g, "(?:'|&#39;)")}</a>`, 'g'), `$1${esc(namen[ti])}</a>`);
      }

      // Homepage: zes tegels uit de eigen taal, in de opmaak van het Nederlandse raster
      if (bestand === 'index.html') {
        const keuze = UITGELICHT.map((nl) => tegels.find((x) => x.thema === themaNaam(nl)));
        let i = 0;
        s = s.replace(/<!-- TEGELS:START[\s\S]*?<!-- TEGELS:END -->/, (blok) => blok.replace(/<article class="tegel-item reveal">[\s\S]*?<\/article>/g, (art) => {
          const x = keuze[i++];
          if (!x) return '';
          return art
            .replace(/<p class="tegel-quote">[\s\S]*?<\/p>/, `<p class="tegel-quote">${esc(t.q[0] + x.spreuk + t.q[1])}</p>`)
            .replace(/<div class="tegel-meta">[\s\S]*?<\/div>/, `<div class="tegel-meta">✦ ${esc(x.thema)}</div>`)
            .replace(/<div class="tegel-acties">[\s\S]*?<\/div>/, `<div class="tegel-acties">
          <button type="button" data-delen data-pad="${taal}/${x.slug}" data-spreuk="${esc(x.spreuk)}" aria-label="${esc(`${u.deel} ${x.spreuk}`)}">${DEELICOON} ${u.delen}</button>
          <a href="${x.slug}.html" aria-label="${esc(`${u.bekijkLabel} ${x.spreuk}`)}">${u.bekijk}</a>
        </div>`);
        }).replace(/<!-- TEGELS:(START[^>]*|END) -->\n?/g, ''));
        // Het archief met genummerde tegels bestaat alleen in het Nederlands
        s = s.replace(/\n\s*<a href="\.\.\/archief\.html" class="btn btn-ghost"[^>]*>[^<]*<\/a>/, '');
        s = s.replace('<div class="stat-num" id="aantal-tegels">', '<div class="stat-num">');
        s = s.replace(/(<div class="stat-num">)\d+(<\/div>\s*<div class="stat-label">Tegeltjes geschreven)/, `$1${tegels.length}$2`);
      } else {
        // Tegelmaker: aanhalingstekens van de taal en het vertaalde standaardthema
        s = s.replace('return { quote, number, theme, format, showBrand, showAvatar };', `return { quote, number, theme, format, showBrand, showAvatar, quotes: ${JSON.stringify(u.quotes)} };`);
      }

      // Teksten
      for (const regel of [...TEKST].sort((p, q) => q[0].length - p[0].length)) {
        const re = rx(regel[0]);
        if (re.test(s)) { gebruikt.add(regel[0]); s = s.replace(rx(regel[0]), () => regel[1 + ti]); }
      }

      // Taalkeuze en gestructureerde data
      s = s.replace(/<!-- TALEN:START -->[\s\S]*?<!-- TALEN:END -->/g, schakelaar(taal, doel));
      const titel = (s.match(/<title>([^<]*)<\/title>/) || [])[1];
      const beschrijving = (s.match(/<meta name="description" content="([^"]*)">/) || [])[1];
      const ld = bestand === 'index.html'
        ? { '@context': 'https://schema.org', '@type': 'WebPage', '@id': url + '#webpage', url, name: titel, description: beschrijving, inLanguage: t.html,
          isPartOf: { '@id': SITE + '#website' }, about: { '@id': SITE + '#person' }, primaryImageOfPage: SITE + 'og-image.png' }
        : { '@context': 'https://schema.org', '@type': 'WebApplication', name: u.ldNaam, url, description: u.ldBeschrijving, applicationCategory: 'DesignApplication',
          operatingSystem: 'Any', inLanguage: t.html, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, creator: { '@type': 'Person', '@id': SITE + '#person', name: 'Simon Simpel', url: SITE } };
      let eerste = true;
      s = s.replace(/\u0000LD\u0000\n?/g, () => (eerste ? ((eerste = false), `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>\n`) : ''));
      s = s.replace('\u0000STIJL\u0000', () => stijl);

      fs.mkdirSync(path.join(root, taal), { recursive: true });
      fs.writeFileSync(path.join(root, taal, doel), s);
    }
  }
  const ongebruikt = TEKST.filter((r) => !gebruikt.has(r[0])).map((r) => r[0]);
  if (ongebruikt.length) meldingen.push(`Niet gevonden in de Nederlandse pagina's (vertaling.js bijwerken):\n  - ${ongebruikt.join('\n  - ')}`);
  console.log(`Homepage en tegelmaker gebouwd in ${CODES.join(', ')}.${meldingen.length ? '\n' + meldingen.join('\n') : ''}`);
  return ongebruikt;
}

module.exports = { bouw, PAGINAS: Object.values(PAGINAS), schakelaar };
if (require.main === module) bouw();
