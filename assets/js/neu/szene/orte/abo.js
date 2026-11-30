// The subscription: the stop at the house goes on, the camera a little
// closer. The front of the house lifts away (the house in section, as on
// the board), and the rooms that belong to the chosen building blocks
// glow: hall (wlan), living room (telefon, handy), the room upstairs on
// the right (computer), the roof window (sicherung), PV and wallbox
// (smarthome). The choice comes with kn:abo (welt.bausteine); before the
// first event the stage reads the boxes of the form.

import { registriere } from 'kn/szene/buehne';
import { setzen, anteil } from 'kn/szene/geo';

const WERTE = ['wlan', 'telefon', 'handy', 'computer', 'sicherung', 'smarthome'];
const an = {};
for (const w of WERTE) an[w] = 0;

// The boxes that are ticked in the form, for the start.
function ausDemFormular() {
  if (typeof document === 'undefined') return [];
  return Array.from(document.querySelectorAll('#abo input[type="checkbox"]:checked'))
    .map((el) => (el.id || '').replace(/^kn-abo-/, '') || el.value)
    .filter((w) => WERTE.includes(w));
}

registriere('abo', {
  aufbau(welt) {
    if (!welt.bausteine.length) welt.bausteine = ausDemFormular();
  },
  immer(zu, welt, dt = 0) {
    const h = welt.wohnhaus;
    if (!h) return false;
    const T = welt.material.welt;
    const dran = zu.szene === 'abo';
    // The front: away between p 0.02 and 0.12, back between 0.8 and 0.88.
    const weg = dran ? setzen(anteil(zu.p, 0.02, 0.12)) * (1 - setzen(anteil(zu.p, 0.78, 0.88))) : 0;
    T.setzeTeil(h.wand, [1, 1 - weg * 0.985, 1], 0, null);
    // The rooms glow by the choice while the section is open; at night
    // like any window.
    const k = dt > 0 ? 1 - Math.exp(-dt * 8) : 1;
    let unterwegs = false;
    for (const w of WERTE) {
      const soll = dran && welt.bausteine.includes(w) ? weg : 0;
      an[w] += (soll - an[w]) * k;
      if (Math.abs(soll - an[w]) > 0.004) unterwegs = true; else an[w] = soll;
      welt.material.setzeGruppe(`abo-${w}`, Math.max(an[w] * 0.92, zu.nacht * 0.85));
    }
    return unterwegs;
  },
});
