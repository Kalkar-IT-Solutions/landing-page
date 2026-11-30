// Open fields at noon, a closer row of pollard willows by a field ditch
// (land.js), a few round bales. No stop: the cab grows on the tractor,
// then the wind brings the newspaper (HTML, anchor traktor-dach).

import { registriere } from 'kn/szene/buehne';
import { F } from 'kn/szene/palette';

registriere('heimnetz', {
  aufbau(welt) {
    const s = welt.statisch;
    for (const [x, z] of [[98, -42], [101, -44.5], [104.5, -41], [117, -47], [120, -45]]) {
      s.zylinder(x, 0.75, z, 0.75, 1.2, 10, F.acker, 0, 'z');
    }
  },
});
