// Net and smart home, in the afternoon: the hall with twelve PV panels and
// dishes at its gables, the house with PV, carport and wallbox, the radio
// mast (bauten.js). Between p 0.3 and 0.6 two radio links reach out from
// the hall, to the clubhouse on the left and to the mast; small bright
// dots run along them, but only while one scrolls (they follow the ride,
// not the clock). From p 0.5 thin lines run from the PV, the wallbox and
// the heating room into one point at the house.

import { registriere } from 'kn/szene/buehne';
import { PLAN } from 'kn/szene/plan';
import { F } from 'kn/szene/palette';
import { baueHalle, baueWallboxhaus, baueFunkmast, baueLeitungen } from 'kn/szene/bauten';
import { setzen, anteil } from 'kn/szene/geo';

const schub = [0, 0, 0];

function laufe(T, leitung, wachs, phase) {
  T.setzeTeil(leitung.teil, wachs, 0, null);
  const { a, b, punkte } = leitung;
  punkte.forEach((teil, k) => {
    if (wachs < 0.99) { T.setzeTeil(teil, 0, 0, null); return; }
    const f = (((phase + k / punkte.length) % 1) + 1) % 1;
    schub[0] = (b[0] - a[0]) * f;
    schub[1] = (b[1] - a[1]) * f;
    schub[2] = (b[2] - a[2]) * f;
    T.setzeTeil(teil, Math.sin(Math.PI * f) > 0.12 ? 1 : 0, 0, schub);
  });
}

registriere('netz', {
  aufbau(welt) {
    const o = PLAN.orte;
    const halle = baueHalle(welt, o.halle[0], o.halle[1]);
    const haus = baueWallboxhaus(welt, o.wallboxhaus[0], o.wallboxhaus[1]);
    const mast = baueFunkmast(welt, o.funkmast[0], o.funkmast[1]);
    const verein = welt.verein ? welt.verein.antenne : [o.vereinsheim[0] + 5.5, 5.4, o.vereinsheim[1] - 0.6];
    const funk = baueLeitungen(welt, [
      { a: halle.links, b: verein },
      { a: halle.rechts, b: mast.schuessel },
    ], 2);
    const strom = baueLeitungen(welt, [
      { a: haus.pv, b: haus.punkt, farbe: F.kern, dicke: 0.07 },
      { a: haus.wallbox, b: haus.punkt, farbe: F.kern, dicke: 0.07 },
      { a: haus.heizung, b: haus.punkt, farbe: F.kern, dicke: 0.07 },
    ], 1);
    welt.statisch.quader(haus.punkt[0], haus.punkt[1] - 0.22, haus.punkt[2], 0.44, 0.44, 0.2, F.retroHell, welt.material.gruppe('netz-strom'));
    welt.netz = { funk, strom };
  },
  immer(zu, welt) {
    const n = welt.netz;
    if (!n) return false;
    const T = welt.material.welt;
    const hier = welt.index('netz');
    const p = zu.index < hier ? 0 : zu.index > hier ? 1 : zu.p;
    const phase = zu.fahrt * 7;
    laufe(T, n.funk[0], setzen(anteil(p, 0.3, 0.44)), phase);
    laufe(T, n.funk[1], setzen(anteil(p, 0.4, 0.56)), phase * 1.1);
    n.strom.forEach((l, k) => laufe(T, l, setzen(anteil(p, 0.5 + k * 0.05, 0.6 + k * 0.05)), phase * 0.8 + k * 0.3));
    welt.material.setzeGruppe('netz-funk', 0.55 + 0.45 * zu.nacht);
    welt.material.setzeGruppe('netz-strom', setzen(anteil(p, 0.6, 0.72)) * 0.9);
    return false;
  },
});
