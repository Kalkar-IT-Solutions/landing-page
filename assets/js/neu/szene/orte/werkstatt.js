// The workshop at the foot of the dyke, late in the afternoon: a shed with
// a mono-pitch roof, its gate open to the camera, darker inside. On the
// bench the 3D printer prints the sign > in willow green, layer by layer,
// between p 0.05 and 0.5, before the tractor passes the gate (about 0.58
// to 0.73), so the finished sign can be seen; at the desk in the gate the
// person with the laptop of people.html (bauten.js). While the tractor passes, the new
// paint runs over it (traktor.js, by its build stage).

import { registriere } from 'kn/szene/buehne';
import { PLAN } from 'kn/szene/plan';
import { baueWerkstatt } from 'kn/szene/bauten';
import { anteil } from 'kn/szene/geo';

const SCHICHTEN = 12;

registriere('werkstatt', {
  aufbau(welt) {
    const [x, z] = PLAN.orte.werkstatt;
    welt.werkstatt = baueWerkstatt(welt, x, z);
  },
  immer(zu, welt) {
    const w = welt.werkstatt;
    if (!w) return false;
    const hier = welt.index('werkstatt');
    const p = zu.index < hier ? 0 : zu.index > hier ? 1 : zu.p;
    const [y0, y1] = w.druck;
    const k = Math.floor(anteil(p, 0.05, 0.5) * SCHICHTEN) / SCHICHTEN;
    welt.material.uniforms.uDruck.value = k <= 0 ? y0 - 1 : y0 + (y1 - y0) * k + 0.001;
    // The head rides on the layer and goes to and fro with the ride.
    const fertig = k >= 1;
    const quer = fertig ? 0 : Math.sin(zu.fahrt * 90) * 0.3;
    welt.material.welt.setzeTeil(w.kopf, 1, 0, [quer, fertig ? y1 - y0 + 0.08 : (y1 - y0) * k, 0]);
    welt.material.setzeGruppe('werkstatt', Math.max(zu.nacht, zu.szene === 'werkstatt' ? 0.35 : 0));
    welt.material.setzeGruppe('werkstatt-schirm', 0.9);
    return false;
  },
});
