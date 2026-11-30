// The clubhouse: long flat house with a canopy and the flag mast, behind
// it the pitch with white lines, two goals and four flood lights of 12 m
// (bauten.js). During the stop the four lights come on one after the other
// between p 0.4 and 0.8 and stay on. The flag moves with the wind.

import { registriere } from 'kn/szene/buehne';
import { PLAN } from 'kn/szene/plan';
import { baueVereinsheim } from 'kn/szene/bauten';
import { setzen, anteil } from 'kn/szene/geo';

registriere('verein', {
  aufbau(welt) {
    const [x, z] = PLAN.orte.vereinsheim;
    welt.verein = baueVereinsheim(welt, x, z, PLAN.orte.platz);
  },
  immer(zu, welt) {
    const v = welt.verein;
    if (!v) return false;
    const hier = welt.index('verein');
    const p = zu.index < hier ? 0 : zu.index > hier ? 1 : zu.p;
    for (let k = 0; k < 4; k += 1) welt.material.setzeGruppe(`flutlicht-${k}`, setzen(anteil(p, 0.4 + k * 0.1, 0.46 + k * 0.1)));
    // The flag: a little shorter and wavier the stronger the wind.
    const w = Math.abs(welt.material.uniforms.uWind.value);
    const welle = Math.sin(zu.fahrt * 23) * w;
    welt.material.welt.setzeTeil(v.fahne, [1 - 0.18 * w + 0.05 * welle, 1 - 0.06 * welle, 1], -0.05 * welle, null);
    return false;
  },
});
