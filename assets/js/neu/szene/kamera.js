// The camera of the ride. It drives sideways along the dyke and looks
// level across it; the horizon is put on the line of the page
// (--kn-horizont) by shifting the lens, not by tilting, so that verticals
// stay vertical. Where the camera rises and tilts (over the field of the
// projects, a little at the hall) the shift gives way by the share `flach`.
// The targets come from plan.js (stand), this module glides towards them.

import * as THREE from 'three';
import { bildwinkel } from 'kn/szene/plan';

const GRAD = Math.PI / 180;
const WERTE = ['cx', 'cy', 'cz', 'neigung', 'flach'];
// Below these differences a value counts as arrived.
const RUHE = { cx: 0.004, cy: 0.004, cz: 0.004, neigung: 0.01, flach: 0.001 };

export function baueKamera() {
  const kamera = new THREE.PerspectiveCamera(32, 16 / 9, 0.5, 1400);
  kamera.rotation.order = 'YXZ';
  const ist = { cx: 0, cy: 7.9, cz: 28, neigung: 0, flach: 1 };
  let breite = 16;
  let hoehe = 9;
  let horizont = 9 * 0.62;

  function wende() {
    const y = (hoehe / 2 - horizont) * ist.flach;
    kamera.aspect = breite / hoehe;
    kamera.fov = bildwinkel(kamera.aspect);
    kamera.setViewOffset(breite, hoehe, 0, y, breite, hoehe);
    kamera.position.set(ist.cx, ist.cy, ist.cz);
    kamera.rotation.set(ist.neigung * GRAD, 0, 0);
    kamera.updateMatrixWorld();
  }

  // w, h: size of the canvas in CSS pixels; horizontPx: the horizon line,
  // measured from its top.
  function setzeGroesse(w, h, horizontPx) {
    breite = Math.max(1, w);
    hoehe = Math.max(1, h);
    horizont = horizontPx;
    wende();
  }

  // Moves towards `soll` (cx, cy, cz, neigung, flach from plan.stand).
  // `dt` in seconds; `springen` skips the smoothing. Returns true as long
  // as it has not arrived.
  function folge(soll, dt, springen) {
    const k = springen ? 1 : 1 - Math.exp(-dt * 6);
    let unterwegs = false;
    for (const n of WERTE) {
      const ziel = soll[n];
      if (!Number.isFinite(ziel)) continue;
      ist[n] += (ziel - ist[n]) * k;
      if (Math.abs(ziel - ist[n]) > RUHE[n]) unterwegs = true;
      else ist[n] = ziel;
    }
    wende();
    return unterwegs;
  }

  // Where the horizon (level directions far away) lies on the canvas now,
  // in CSS px from its top: on --kn-horizont with the full lens shift and
  // no tilt; higher where the camera looks down and the shift gives way.
  function horizontIst() {
    const mitte = hoehe / 2 - (hoehe / 2 - horizont) * ist.flach;
    const f = (hoehe / 2) / Math.tan((kamera.fov * GRAD) / 2);
    return mitte + f * Math.tan(ist.neigung * GRAD);
  }

  wende();
  return { kamera, ist, setzeGroesse, folge, horizontIst };
}
