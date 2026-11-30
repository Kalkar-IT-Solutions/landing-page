// The farm of the Lower Rhine: house with half-hipped gables, the barn
// across, two silos; in front by the way the farm shop with its sign, on
// which the old web page hangs (bauten.js). During the stop the old page
// goes (p 0.30 to 0.35) and a new one builds up in four steps between
// p 0.35 and 0.75: head line, picture, three lines, a button in willow
// green. Before the scene the old page hangs there, after it the new one.

import { registriere } from 'kn/szene/buehne';
import { PLAN } from 'kn/szene/plan';
import { baueHof, baueHofladen } from 'kn/szene/bauten';
import { setzen, anteil } from 'kn/szene/geo';

registriere('betrieb', {
  aufbau(welt) {
    const [hx, hz] = PLAN.orte.hof;
    baueHof(welt, hx, hz);
    const [lx, lz] = PLAN.orte.hofladen;
    welt.hofladen = baueHofladen(welt, lx, lz);
  },
  immer(zu, welt) {
    const l = welt.hofladen;
    if (!l) return false;
    const T = welt.material.welt;
    const hier = welt.index('betrieb');
    const p = zu.index < hier ? 0 : zu.index > hier ? 1 : zu.p;
    T.setzeTeil(l.alt, 1 - setzen(anteil(p, 0.3, 0.35)), 0, null);
    l.neu.forEach((teil, k) => T.setzeTeil(teil, setzen(anteil(p, 0.35 + k * 0.1, 0.42 + k * 0.1)), 0, null));
    return false;
  },
});
