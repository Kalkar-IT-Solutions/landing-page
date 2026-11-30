// The field of the projects: seven parcels behind the dyke in their
// project colours, blades as high as each project is ripe (flur.js of the
// scene). The camera rises at the start of the scene so that all seven are
// in the picture (plan.js). The parcel whose card shows rises by 0.4 m and
// the others step back: kn:zeig sets uHebe in the material (buehne.js).

import { registriere } from 'kn/szene/buehne';
import { baueFlur } from 'kn/szene/flur';

registriere('flur', {
  aufbau(welt) {
    welt.flur = baueFlur(welt);
  },
});
