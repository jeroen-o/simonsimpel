// Rendert genummerde tegeltjes uit tegeltjes/tegels.json naar PNG (1080x1080) met de
// tekenlogica van tegelmaker.html en verkleint ze.
// Gebruik: node tools/maak-tegels.js 150 151   (zonder nummers: alles wat nog geen PNG heeft)
const fs = require('fs');
const path = require('path');
const { root, renderTegels } = require('./gedeeld');

const tegels = JSON.parse(fs.readFileSync(path.join(root, 'tegeltjes/tegels.json'), 'utf8'));
const bestand = (n) => path.join(root, 'tegeltjes', `simonsimpel-nr${n}-square-1080x1080.png`);
const gevraagd = process.argv.slice(2).map(Number);
const lijst = tegels.filter((t) => (gevraagd.length ? gevraagd.includes(t.nummer) : !fs.existsSync(bestand(t.nummer))));

renderTegels(lijst.map((t) => ({ bestand: bestand(t.nummer), quote: t.spreuk, number: String(t.nummer), theme: t.thema })))
  .then(() => lijst.forEach((t) => console.log('gemaakt:', path.relative(root, bestand(t.nummer)))));
