// The start: free land in the morning, pollard willows by the ditch, far
// to the left of the middle the church tower and the town hall of Kalkar
// on the horizon (land.js). By the way the floppy disks and the grey
// program window (altlast.js), then the two posts of the poster that
// introduces me (its board is HTML, anchor hero-plakat). Sheep behind
// the dyke.

import { registriere } from 'kn/szene/buehne';
import { PLAN } from 'kn/szene/plan';
import { bauePlakat, baueSchafe } from 'kn/szene/bauten';

registriere('hero', {
  aufbau(welt) {
    bauePlakat(welt, PLAN.orte.plakat);
    baueSchafe(welt, 44, -17);
    baueSchafe(welt, -18, -22);
  },
});
