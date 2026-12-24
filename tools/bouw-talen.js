// Bouwt de tegeltjes in het Engels, Duits en Frans uit tegeltjes/voorbeelden.<taal>.txt:
//   <taal>/index.html (overzicht met filter), <taal>/<naam>.html (deelpagina) en <taal>/<naam>.png.
// De drie bestanden hebben dezelfde volgorde, zodat tegels onderling als vertaling gekoppeld zijn.
// Gebruik: node tools/bouw-talen.js   (daarna node tools/bouw-tegels.js voor de sitemap)
const fs = require('fs');
const path = require('path');
const { root, SITE, TALEN, esc, DEELICOON, leesVoorbeelden, renderTegels, tegelpagina } = require('./gedeeld');

const UI = {
  en: { titel: '{n} office tiles to share | Simon Simpel', kop: '{n} tiles to <em>borrow</em>.', eyebrow: 'Dutch tile wisdom',
    beschrijving: '{n} short sayings for the workplace by Simon Simpel, in the tradition of Dutch tile wisdom: leadership, customers, meetings, thank you and farewell. Share one in a tap.',
    intro: 'In the Netherlands, wisdom goes on a tile. Here are {n} of them for the office: pick one and share it with your team, your boss or the colleague who is leaving.',
    alles: 'All', tegels: 'tiles', delen: 'Share', bekijk: 'View', deelLabel: 'Share this tile:', bekijkLabel: 'View this tile:', filter: 'Filter by theme',
    label: 'Tile about {thema}', kopje: 'Tile ✦ {thema}', paginaTitel: '{citaat} — a tile about {thema} | Simon Simpel', paginaBeschrijving: 'Tile wisdom by Simon Simpel about {thema}: {citaat}',
    terug: 'All tiles', vorige: 'Previous', volgende: 'Next' },
  de: { titel: '{n} Bürosprüche zum Teilen | Simon Simpel', kop: '{n} Kacheln zum <em>Ausleihen</em>.', eyebrow: 'Niederländische Kachelweisheit',
    beschrijving: '{n} kurze Sprüche fürs Büro von Simon Simpel, nach niederländischer Kacheltradition: Führung, Kunden, Meetings, Danke und Abschied. Mit einem Tipp geteilt.',
    intro: 'In den Niederlanden gehört Weisheit auf eine Kachel. Hier sind {n} davon fürs Büro: such dir eine aus und teile sie mit dem Team, der Chefin oder dem Kollegen, der geht.',
    alles: 'Alle', tegels: 'Kacheln', delen: 'Teilen', bekijk: 'Ansehen', deelLabel: 'Diese Kachel teilen:', bekijkLabel: 'Diese Kachel ansehen:', filter: 'Nach Thema filtern',
    label: 'Kachel zum Thema {thema}', kopje: 'Kachel ✦ {thema}', paginaTitel: '{citaat} — Kachel zum Thema {thema} | Simon Simpel', paginaBeschrijving: 'Kachelweisheit von Simon Simpel zum Thema {thema}: {citaat}',
    terug: 'Alle Kacheln', vorige: 'Zurück', volgende: 'Weiter' },
  fr: { titel: '{n} maximes de bureau à partager | Simon Simpel', kop: '{n} carreaux à <em>emprunter</em>.', eyebrow: 'Sagesse néerlandaise sur carreau',
    beschrijving: '{n} maximes courtes pour le bureau par Simon Simpel, dans la tradition néerlandaise du carreau : leadership, clients, réunions, merci et départ. À partager en un geste.',
    intro: 'Aux Pays-Bas, la sagesse s\'écrit sur un carreau. En voici {n} pour le bureau : choisissez-en un et partagez-le avec l\'équipe, votre manager ou le collègue qui s\'en va.',
    alles: 'Tous', tegels: 'carreaux', delen: 'Partager', bekijk: 'Voir', deelLabel: 'Partager ce carreau :', bekijkLabel: 'Voir ce carreau :', filter: 'Filtrer par thème',
    label: 'Carreau sur le thème {thema}', kopje: 'Carreau ✦ {thema}', paginaTitel: '{citaat} — carreau sur le thème {thema} | Simon Simpel', paginaBeschrijving: 'Maxime de Simon Simpel sur le thème {thema} : {citaat}',
    terug: 'Tous les carreaux', vorige: 'Précédent', volgende: 'Suivant' },
};
const codes = Object.keys(UI);
// Franse typografie: vaste spatie voor ? ! : ;
const netjes = (taal, s) => (taal === 'fr' ? s.replace(/ ([?!:;])/g, '\u00A0$1') : s);
const data = Object.fromEntries(codes.map((c) => [c, leesVoorbeelden(`tegeltjes/voorbeelden.${c}.txt`).map((t) => ({ ...t, spreuk: netjes(c, t.spreuk) }))]));
const n = data[codes[0]].length;
if (!codes.every((c) => data[c].length === n)) throw new Error('De taalbestanden moeten evenveel tegels hebben, in dezelfde volgorde.');
const vul = (s, w) => s.replace(/\{(\w+)\}/g, (_, k) => w[k]);

(async () => {
  for (const c of codes) {
    const u = UI[c], t = TALEN[c], tegels = data[c];
    const map = path.join(root, c);
    fs.mkdirSync(map, { recursive: true });
    const geldig = new Set(['index.html', 'home.html', 'tegelmaker.html', ...tegels.flatMap((x) => [`${x.slug}.html`, `${x.slug}.png`])]);
    fs.readdirSync(map).filter((f) => !geldig.has(f)).forEach((f) => fs.unlinkSync(path.join(map, f)));
    const themas = [...new Set(tegels.map((x) => x.thema))];
    const citaat = (x) => `${t.q[0]}${x.spreuk}${t.q[1]}`;

    tegels.forEach((x, i) => {
      const w = { thema: x.thema, citaat: citaat(x) };
      fs.writeFileSync(path.join(map, `${x.slug}.html`), tegelpagina({
        taal: c, map: c, bestand: x.slug, afbeelding: `${x.slug}.png`, spreuk: x.spreuk, thema: x.thema,
        label: vul(u.label, w), kopje: vul(u.kopje, w), titel: vul(u.paginaTitel, w), beschrijving: vul(u.paginaBeschrijving, w),
        delen: `data-pad="${c}/${x.slug}"`,
        terug: { href: 'index.html', tekst: u.terug },
        vorige: tegels[i - 1] && { href: `${tegels[i - 1].slug}.html`, tekst: u.vorige },
        volgende: tegels[i + 1] && { href: `${tegels[i + 1].slug}.html`, tekst: u.volgende },
        alternatieven: codes.map((a) => ({ taal: a, href: `${SITE}${a}/${data[a][i].slug}.html` })),
      }));
    });

    const w = { n };
    const url = `${SITE}${c}/`;
    const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', url, name: vul(u.titel, w), description: vul(u.beschrijving, w), inLanguage: t.html,
      isPartOf: { '@id': SITE + '#website' }, author: { '@id': SITE + '#person' },
      mainEntity: { '@type': 'ItemList', numberOfItems: n, itemListElement: tegels.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: `${url}${x.slug}.html`, item: { '@type': 'Quotation', text: x.spreuk, about: x.thema, inLanguage: t.html } })) } };
    const talen = [['nl', '../voorbeelden.html'], ...codes.map((a) => [a, `../${a}/`])]
      .map(([a, h]) => (a === c ? `<span aria-current="page">${TALEN[a].naam}</span>` : `<a href="${h}" hreflang="${a}" lang="${a}">${TALEN[a].naam}</a>`)).join('');
    fs.writeFileSync(path.join(map, 'index.html'), `<!DOCTYPE html>
<html lang="${t.html}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(vul(u.titel, w))}</title>
<meta name="description" content="${esc(vul(u.beschrijving, w))}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="nl" href="${SITE}voorbeelden.html">
${codes.map((a) => `<link rel="alternate" hreflang="${a}" href="${SITE}${a}/">`).join('\n')}
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(vul(u.titel, w))}">
<meta property="og:description" content="${esc(vul(u.beschrijving, w))}">
<meta property="og:image" content="${url}${tegels[0].slug}.png">
<meta property="og:image:width" content="1080">
<meta property="og:image:height" content="1080">
<meta property="og:locale" content="${t.locale}">
<meta property="og:site_name" content="Simon Simpel">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="../favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="../favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png">
<meta name="theme-color" content="#1c3a6e">
<script type="application/ld+json">
${JSON.stringify(ld)}
</script>
<link rel="preload" href="../fonts/manrope-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../tegelpagina.css">
</head>
<body class="overzicht">
<header class="kop breed">
  <a href="home.html" class="merk"><span>S</span>Simon&nbsp;<em>Simpel</em></a>
  <nav class="talen" aria-label="Language">${talen}</nav>
</header>
<main class="breed">
  <p class="label">${u.eyebrow}</p>
  <h1>${vul(u.kop, w)}</h1>
  <p class="intro">${esc(netjes(c, vul(u.intro, w)))}</p>
  <div class="filter" role="group" aria-label="${u.filter}">
    <button type="button" data-filter="" aria-pressed="true">${u.alles}</button>
${themas.map((th) => `    <button type="button" data-filter="${esc(th)}" aria-pressed="false">${esc(th)}</button>`).join('\n')}
  </div>
  <p class="teller" id="teller" aria-live="polite">${n} ${u.tegels}</p>
  <ul class="vb-grid">
${tegels.map((x) => `    <li class="vb" data-thema="${esc(x.thema)}">
      <span class="vb-thema">${esc(x.thema)}</span>
      <blockquote><a href="${x.slug}.html">${esc(citaat(x))}</a></blockquote>
      <div class="vb-acties">
        <button type="button" data-delen data-pad="${c}/${x.slug}" data-spreuk="${esc(x.spreuk)}" aria-label="${esc(`${u.deelLabel} ${x.spreuk}`)}">${DEELICOON} ${u.delen}</button>
        <a href="${x.slug}.html" aria-label="${esc(`${u.bekijkLabel} ${x.spreuk}`)}">${u.bekijk}</a>
      </div>
    </li>`).join('\n')}
  </ul>
</main>
<footer>
  ${t.voet.filter(([h]) => h !== 'index.html').map(([h, naam]) => `<a href="${h}">${naam}</a>`).join(' ✦ ')}
</footer>
<script>
(function () {
  var knoppen = document.querySelectorAll('.filter button'), kaarten = document.querySelectorAll('.vb'), teller = document.getElementById('teller');
  knoppen.forEach(function (k) {
    k.addEventListener('click', function () {
      var f = k.getAttribute('data-filter'), aantal = 0;
      knoppen.forEach(function (b) { b.setAttribute('aria-pressed', b === k); });
      kaarten.forEach(function (kaart) { var toon = !f || kaart.getAttribute('data-thema') === f; kaart.hidden = !toon; if (toon) aantal++; });
      teller.textContent = aantal + ' ${u.tegels}';
    });
  });
  var gevraagd = new URLSearchParams(location.search).get('thema');
  if (gevraagd) knoppen.forEach(function (k) { if (k.getAttribute('data-filter') === gevraagd) k.click(); });
})();
</script>
<script src="../delen.js" defer></script>
</body>
</html>
`);
    const ontbreekt = tegels.filter((x) => !fs.existsSync(path.join(map, `${x.slug}.png`)));
    await renderTegels(ontbreekt.map((x) => ({ bestand: path.join(map, `${x.slug}.png`), quote: x.spreuk, theme: x.thema.toLocaleUpperCase(t.html), quotes: t.q })));
    console.log(`${c}/: ${n} tegels, ${ontbreekt.length} nieuwe afbeeldingen.`);
  }
})();
