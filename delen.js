/* Deelvenster voor tegeltjes. Gebruik: <button data-delen data-nr="150" data-spreuk="...">
   of, voor een voorbeeldtegel, data-pad="voorbeelden/<naam>" in plaats van data-nr.
   Geen opslag, geen tracking: alleen deellinks en de deelfunctie van het apparaat. */
(function () {
  var BASIS = new URL('.', document.currentScript.src).href;       // map van dit script (werkt ook lokaal)
  var SITE = 'https://simonsimpel.nl/';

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

  var dialog = document.createElement('dialog');
  dialog.className = 'delen-dialog';
  dialog.setAttribute('aria-labelledby', 'delen-titel');
  dialog.innerHTML =
    '<div class="delen-inner">' +
      '<div class="delen-kop"><h2 id="delen-titel">Deel dit tegeltje</h2>' +
      '<button type="button" class="delen-sluit" aria-label="Sluiten">&times;</button></div>' +
      '<p class="delen-spreuk"></p>' +
      '<div class="delen-lijst">' +
        '<button type="button" class="delen-breed" data-k="systeem" hidden>Delen via je telefoon (ook Instagram)</button>' +
        '<a data-k="whatsapp" target="_blank" rel="noopener">WhatsApp</a>' +
        '<a data-k="linkedin" target="_blank" rel="noopener">LinkedIn</a>' +
        '<a data-k="facebook" target="_blank" rel="noopener">Facebook</a>' +
        '<a data-k="x" target="_blank" rel="noopener">X</a>' +
        '<a data-k="telegram" target="_blank" rel="noopener">Telegram</a>' +
        '<a data-k="mail">E-mail</a>' +
        '<button type="button" data-k="kopieer">Kopieer link</button>' +
        '<a data-k="download" download>Download afbeelding</a>' +
      '</div>' +
      '<p class="delen-tip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>Instagram heeft geen deellink: download de afbeelding en plaats hem in de app, of gebruik op je telefoon de bovenste knop. Tag <a href="https://www.instagram.com/simonsimpel2000/" target="_blank" rel="noopener">@simonsimpel2000</a>, dan ziet Simon het ook.</p>' +
      '<p class="delen-status" role="status"></p>' +
    '</div>';
  document.body.appendChild(dialog);

  var q = function (k) { return dialog.querySelector('[data-k="' + k + '"]'); };
  var status = dialog.querySelector('.delen-status');
  var huidig = null;   // { nr, spreuk, url, tekst, bestand }

  function open(nr, pad, spreuk) {
    var url = SITE + (pad || 'tegeltjes/' + nr) + '.html';
    var beeld = BASIS + (pad ? pad + '.png' : 'tegeltjes/simonsimpel-nr' + nr + '-square-1080x1080.png');
    var naam = 'simonsimpel-tegeltje' + (nr ? '-' + nr : '') + '.png';
    var onderwerp = nr ? 'Tegeltje \u2116 ' + nr + ' van Simon Simpel' : 'Tegeltje van Simon Simpel';
    var tekst = '\u201C' + spreuk + '\u201D \u2014 Simon Simpel';
    var e = encodeURIComponent;
    huidig = { onderwerp: onderwerp, spreuk: spreuk, url: url, tekst: tekst, bestand: null };
    dialog.querySelector('.delen-spreuk').textContent = '\u201C' + spreuk + '\u201D';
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
    var klaar = function () { status.textContent = 'Link gekopieerd.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(huidig.url).then(klaar, function () { window.prompt('Kopieer deze link:', huidig.url); });
    } else { window.prompt('Kopieer deze link:', huidig.url); }
  });
  dialog.querySelector('.delen-sluit').addEventListener('click', sluit);
  dialog.addEventListener('click', function (ev) { if (ev.target === dialog) sluit(); });

  document.addEventListener('click', function (ev) {
    var knop = ev.target.closest && ev.target.closest('[data-delen]');
    if (!knop) return;
    ev.preventDefault();
    open(knop.getAttribute('data-nr'), knop.getAttribute('data-pad'), knop.getAttribute('data-spreuk'));
  });
})();
