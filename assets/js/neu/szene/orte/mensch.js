// The rest: at dusk the beech of Kalkar IT at the foot of the dyke, its
// crown from the twelve circles of beech.html, and a bench on the crown
// below it (bauten.js). The tractor stops before the bench; in the houses
// of the villages the windows light up one after the other (land.js).

import { registriere } from 'kn/szene/buehne';
import { PLAN } from 'kn/szene/plan';
import { baueBuche, baueBank } from 'kn/szene/bauten';

registriere('mensch', {
  aufbau(welt) {
    const [bx, bz] = PLAN.orte.buche;
    baueBuche(welt, bx, bz);
    const [x, z] = PLAN.orte.bank;
    baueBank(welt, x, z);
  },
});
