// The house below the dyke: tiled gable roof, light plaster, six windows,
// hedge, letter box, carport with a wallbox (bauten.js). By the way the
// tube monitor and the modem. During the stop three arcs spread from the
// router over the garden between p 0.45 and 0.8: the WLAN reaches every
// room now. They fold away at the end of the scene, before the section.

import { registriere } from 'kn/szene/buehne';
import { PLAN } from 'kn/szene/plan';
import { baueWohnhaus } from 'kn/szene/bauten';
import { setzen, anteil } from 'kn/szene/geo';

registriere('zuhause', {
  aufbau(welt) {
    const [x, z] = PLAN.orte.wohnhaus;
    welt.wohnhaus = baueWohnhaus(welt, x, z);
  },
  immer(zu, welt) {
    const h = welt.wohnhaus;
    if (!h) return false;
    const dran = zu.szene === 'zuhause';
    h.ringe.forEach((teil, k) => {
      const an = dran ? setzen(anteil(zu.p, 0.45 + k * 0.11, 0.58 + k * 0.11)) * (1 - anteil(zu.p, 0.9, 0.99)) : 0;
      welt.material.welt.setzeTeil(teil, an, 0, null);
    });
    return false;
  },
});
