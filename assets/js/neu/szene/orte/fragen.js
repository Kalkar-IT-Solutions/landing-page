// The goal: night falls, and at the foot of the dyke stands the phone
// like a barn door in the field, its screen lit (handytor.js). The
// tractor rolls out to the left of it, lights on. What stands on the
// screen is HTML (anchor tor-schirm): the real app icons, the questions,
// the form.

import { registriere } from 'kn/szene/buehne';
import { baueHandytor } from 'kn/szene/handytor';
import { anteil } from 'kn/szene/geo';

registriere('fragen', {
  aufbau(welt) {
    welt.tor = baueHandytor(welt);
  },
  immer(zu, welt) {
    const hier = welt.index('fragen');
    const nah = zu.index >= hier - 1 ? 1 : 0;
    const an = nah * (0.4 + 0.6 * anteil(zu.tag, 0.9, 0.97));
    welt.material.setzeGruppe('tor', 0.1 + 0.12 * an);
    welt.material.setzeGruppe('tor-kacheln', 0.35 + 0.6 * an);
    return false;
  },
});
