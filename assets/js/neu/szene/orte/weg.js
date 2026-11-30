// The way, towards evening: four milestones at the rear edge of the way,
// each gets a bright edge when the tractor passes it; behind the dyke the
// tower mill of Horizont, whose sails turn only while one scrolls and run
// out within two seconds (bauten.js).

import { registriere } from 'kn/szene/buehne';
import { PLAN, TRAKTOR } from 'kn/szene/plan';
import { baueSteine, baueMuehle } from 'kn/szene/bauten';
import { setzen, anteil } from 'kn/szene/geo';

let winkel = 0;
let tempo = 0;

registriere('weg', {
  aufbau(welt) {
    welt.steine = baueSteine(welt, PLAN.orte.steine);
    const [x, z] = PLAN.orte.muehle;
    welt.muehle = baueMuehle(welt, x, z);
  },
  immer(zu, welt, dt = 0) {
    const T = welt.material.welt;
    const mitte = (welt.tx || 0) + TRAKTOR.mitte;
    for (const s of welt.steine || []) T.setzeTeil(s.teil, [1, setzen(anteil(mitte, s.x - 1.2, s.x + 0.6)), 1], 0, null);
    welt.material.setzeGruppe('steine', zu.nacht * 0.7);
    if (!welt.muehle) return false;
    // The sails: driven by the speed of the scroll near the mill, running
    // out over about two seconds.
    const hier = welt.index('weg');
    const nah = Math.abs(zu.index - hier) <= 1;
    const soll = nah ? Math.min(2.6, Math.abs(zu.tempo) * 2.2) : 0;
    const k = dt > 0 ? 1 - Math.exp(-dt * (soll > tempo ? 4 : 1.6)) : 1;
    tempo += (soll - tempo) * k;
    if (tempo < 0.004) tempo = 0;
    winkel -= tempo * dt;
    T.setzeTeil(welt.muehle.fluegel, 1, winkel, null);
    return tempo > 0;
  },
});
