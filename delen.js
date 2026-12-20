/* Deelvenster voor tegeltjes. Gebruik: <button data-delen data-pad="<map>/<paginanaam>" data-spreuk="...">
   en optioneel data-beeld (pad van de PNG) en data-nr. De taal volgt <html lang>.
   Geen opslag, geen tracking: alleen deellinks en de deelfunctie van het apparaat. */
(function () {
  var BASIS = new URL('.', document.currentScript.src).href;       // map van dit script (werkt ook lokaal)
  var SITE = 'https://simonsimpel.nl/';
  var IG = 'https://www.instagram.com/simonsimpel2000/';
  var TEKST = {
    nl: { q: ['\u201C', '\u201D'], titel: 'Deel dit tegeltje', sluit: 'Sluiten', systeem: 'Delen via je telefoon (ook Instagram)',
      mail: 'E-mail', kopieer: 'Kopieer link', download: 'Download afbeelding', gekopieerd: 'Link gekopieerd.', vraag: 'Kopieer deze link:',
      onderwerp: 'Tegeltje van Simon Simpel', onderwerpNr: 'Tegeltje \u2116 {nr} van Simon Simpel',
      tip: 'Instagram heeft geen deellink: download de afbeelding en plaats hem in de app, of gebruik op je telefoon de bovenste knop. Tag {ig}, dan ziet Simon het ook.' },
    en: { q: ['\u201C', '\u201D'], titel: 'Share this tile', sluit: 'Close', systeem: 'Share from your phone (Instagram too)',
      mail: 'Email', kopieer: 'Copy link', download: 'Download image', gekopieerd: 'Link copied.', vraag: 'Copy this link:',
      onderwerp: 'A tile by Simon Simpel', onderwerpNr: 'Tile \u2116 {nr} by Simon Simpel',
      tip: 'Instagram has no share link: download the image and post it in the app, or use the top button on your phone. Tag {ig} so Simon sees it too.' },
    de: { q: ['\u201E', '\u201C'], titel: 'Diese Kachel teilen', sluit: 'Schlie\u00DFen', systeem: '\u00DCber dein Handy teilen (auch Instagram)',
      mail: 'E-Mail', kopieer: 'Link kopieren', download: 'Bild herunterladen', gekopieerd: 'Link kopiert.', vraag: 'Diesen Link kopieren:',
      onderwerp: 'Eine Kachel von Simon Simpel', onderwerpNr: 'Kachel \u2116 {nr} von Simon Simpel',
      tip: 'Instagram hat keinen Teilen-Link: Lade das Bild herunter und poste es in der App, oder nutze auf dem Handy den oberen Button. Markiere {ig}, dann sieht Simon es auch.' },
    fr: { q: ['\u00AB\u00A0', '\u00A0\u00BB'], titel: 'Partager ce carreau', sluit: 'Fermer', systeem: 'Partager depuis votre t\u00E9l\u00E9phone (Instagram aussi)',
      mail: 'E-mail', kopieer: 'Copier le lien', download: 'T\u00E9l\u00E9charger l\u2019image', gekopieerd: 'Lien copi\u00E9.', vraag: 'Copiez ce lien\u00A0:',
      onderwerp: 'Un carreau de Simon Simpel', onderwerpNr: 'Carreau \u2116 {nr} de Simon Simpel',
      tip: 'Instagram n\u2019a pas de lien de partage\u00A0: t\u00E9l\u00E9chargez l\u2019image et publiez-la dans l\u2019appli, ou utilisez le premier bouton sur votre t\u00E9l\u00E9phone. Identifiez {ig} pour que Simon le voie aussi.' }
  };
  var T = TEKST[(document.documentElement.lang || 'nl').slice(0, 2)] || TEKST.nl;

  var css = '' +
    '.delen-dialog{border:1.5px solid #1c3a6e;border-radius:16px;padding:0;background:#faf6ec;color:#1a1a1a;width:min(420px,calc(100vw - 32px));font-family:Manrope,system-ui,sans-serif;box-shadow:0 24px 60px rgba(20,40,78,.28)}' +
    '.delen-dialog::backdrop{background:rgba(20,40,78,.45)}' +
    '.delen-inner{padding:22px}' +
    '.delen-kop{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:6px}' +
    '.delen-kop h2{font-family:Fraunces,Georgia,serif;font-size:22px;font-weight:500;margin:0}' +
    '.delen-sluit{width:44px;height:44px;border-radius:999px;border:1.5px solid #1a1a1a;background:none;font-size:22px;line-height:1;cursor:pointer;color:inherit}' +
    '.delen-spreuk{font-family:Fraunces,Georgia,serif;font-style:italic;color:#14284e;font-size:16px;margin:0 0 16px}' +
    '.delen-lijst{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.delen-lijst a,.delen-lijst button{display:flex;align-items:center;justify-content:center;min-height:48px;padding:10px 12px;border-radius:12px;border:1.5px solid #1c3a6e;background:#fff;color:#14284e;font:600 15px Manrope,system-ui,sans-serif;text-decoration:none;cursor:pointer;text-align:center}' +
    '.delen-lijst a:hover,.delen-lijst button:hover{background:#1c3a6e;color:#faf6ec}' +
    '.delen-lijst .delen-breed{grid-column:1/-1;background:#1c3a6e;color:#faf6ec}' +
    '.delen-tip{font-size:13px;color:#5a5a5a;margin:14px 0 0}.delen-tip a{color:#1c3a6e;font-weight:600}' +
    '.delen-status{font-size:13px;color:#1c3a6e;font-weight:600;min-height:18px;margin:8px 0 0}';
  var stijl = document.createElement('style');
  stijl.textContent = css;
  document.head.appendChild(stijl);

  var IGICOON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>';
  var dialog = document.createElement('dialog');
  dialog.className = 'delen-dialog';
  dialog.setAttribute('aria-labelledby', 'delen-titel');
  dialog.innerHTML =
    '<div class="delen-inner">' +
      '<div class="delen-kop"><h2 id="delen-titel">' + T.titel + '</h2>' +
      '<button type="button" class="delen-sluit" aria-label="' + T.sluit + '">&times;</button></div>' +
      '<p class="delen-spreuk"></p>' +
      '<div class="delen-lijst">' +
        '<button type="button" class="delen-breed" data-k="systeem" hidden>' + T.systeem + '</button>' +
        '<a data-k="whatsapp" target="_blank" rel="noopener">WhatsApp</a>' +
        '<a data-k="linkedin" target="_blank" rel="noopener">LinkedIn</a>' +
        '<a data-k="facebook" target="_blank" rel="noopener">Facebook</a>' +
        '<a data-k="x" target="_blank" rel="noopener">X</a>' +
        '<a data-k="telegram" target="_blank" rel="noopener">Telegram</a>' +
        '<a data-k="mail">' + T.mail + '</a>' +
        '<button type="button" data-k="kopieer">' + T.kopieer + '</button>' +
        '<a data-k="download" download>' + T.download + '</a>' +
      '</div>' +
      '<p class="delen-tip">' + IGICOON + T.tip.replace('{ig}', '<a href="' + IG + '" target="_blank" rel="noopener">@simonsimpel2000</a>') + '</p>' +
      '<p class="delen-status" role="status"></p>' +
    '</div>';
  document.body.appendChild(dialog);

  var q = function (k) { return dialog.querySelector('[data-k="' + k + '"]'); };
  var status = dialog.querySelector('.delen-status');
  var huidig = null;   // { onderwerp, spreuk, url, tekst, bestand }

  function open(nr, pad, beeldpad, spreuk) {
    var url = SITE + pad + '.html';
    var beeld = BASIS + (beeldpad || pad + '.png');
    var naam = 'simonsimpel-tegeltje' + (nr ? '-' + nr : '') + '.png';
    var onderwerp = nr ? T.onderwerpNr.replace('{nr}', nr) : T.onderwerp;
    var citaat = T.q[0] + spreuk + T.q[1];
    var tekst = citaat + ' \u2014 Simon Simpel';
    var e = encodeURIComponent;
    huidig = { onderwerp: onderwerp, spreuk: spreuk, url: url, tekst: tekst, bestand: null };
    dialog.querySelector('.delen-spreuk').textContent = citaat;
    q('whatsapp').href = 'https://wa.me/?text=' + e(tekst + ' ' + url);
    q('linkedin').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + e(url);
    q('facebook').href = 'https://www.facebook.com/sharer/sharer.php?u=' + e(url);
    q('x').href = 'https://twitter.com/intent/tweet?text=' + e(tekst) + '&url=' + e(url);
    q('telegram').href = 'https://t.me/share/url?url=' + e(url) + '&text=' + e(tekst);
    q('mail').href = 'mailto:?subject=' + e(onderwerp) + '&body=' + e(tekst + '\n\n' + url);
    q('download').href = beeld;
    q('download').setAttribute('download', naam);
    q('systeem').hidden = !navigator.share;
    status.textContent = '';
    // Afbeelding alvast ophalen, zodat delen direct na de tik kan (vereist door iOS).
    if (navigator.share && window.fetch && window.File) {
      var doel = huidig;
      fetch(beeld).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
        if (b) doel.bestand = new File([b], naam, { type: 'image/png' });
      }).catch(function () {});
    }
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
  }
  function sluit() { if (dialog.close) dialog.close(); else dialog.removeAttribute('open'); }

  q('systeem').addEventListener('click', function () {
    var d = { title: huidig.onderwerp, text: huidig.tekst, url: huidig.url };
    if (huidig.bestand && navigator.canShare && navigator.canShare({ files: [huidig.bestand] })) d.files = [huidig.bestand];
    navigator.share(d).catch(function () {});
  });
  q('kopieer').addEventListener('click', function () {
    var klaar = function () { status.textContent = T.gekopieerd; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(huidig.url).then(klaar, function () { window.prompt(T.vraag, huidig.url); });
    } else { window.prompt(T.vraag, huidig.url); }
  });
  dialog.querySelector('.delen-sluit').addEventListener('click', sluit);
  dialog.addEventListener('click', function (ev) { if (ev.target === dialog) sluit(); });

  document.addEventListener('click', function (ev) {
    var knop = ev.target.closest && ev.target.closest('[data-delen]');
    if (!knop) return;
    ev.preventDefault();
    open(knop.getAttribute('data-nr'), knop.getAttribute('data-pad'), knop.getAttribute('data-beeld'), knop.getAttribute('data-spreuk'));
  });
})();
