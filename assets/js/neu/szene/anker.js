// Anchors: the screen positions of named world points for the HTML layer.
// After every drawn frame the stage projects the anchors whose element is
// in the document and writes, inline on that element (class kn-anker,
// data-kn-anker="<name>"):
//
//   --kn-ax, --kn-ay   position in CSS px from the top left of the screen
//                      (for a rectangle its top left corner)
//   --kn-aw, --kn-ah   width and height in px (rectangles only)
//   --kn-am            px per metre at that depth (a number)
//   data-kn-sicht      while the point is in front of the camera and at
//                      most 20 % beside the picture
//
// Boards on the place "traktor" (data-kn-platz="traktor") get the anchor
// traktor-dach without naming it. base.css places the boards from these
// values and falls back to --kn-ax-fest, --kn-ay-fest without them.
// Foundation: working, package A may refine it. No layout is read here.
//
//   const liste = sammle()                       once, and again after kn:neu
//   schreibe(liste, kamera, breite, hoehe, punkte, nah, welt)
//       kamera  the THREE.PerspectiveCamera after updateMatrixWorld()
//       breite, hoehe  size of the canvas in CSS px (it starts at the top
//               left of the screen, as the boards' box does)
//       punkte  PLAN.anker: name -> [x, y, z] | (welt) => [x, y, z]
//               | { lo: [x, y, z], ru: [x, y, z] } (corners top left, bottom right)
//       nah     Set of scene ids whose anchors are written (the current
//               scene and its neighbours); others are left alone
//   loesche(liste)                               takes every value away (stage off)

import { Vector3 } from 'three';

const v = new Vector3();
const w = new Vector3();

// Every anchored element of the page: [{ el, name, szene }].
export function sammle(wurzel = document) {
  const liste = [];
  for (const el of wurzel.querySelectorAll('[data-kn-anker], .kn-tafel[data-kn-platz="traktor"]')) {
    const heim = el.closest('[data-kn-szene]');
    liste.push({ el, name: el.dataset.knAnker || 'traktor-dach', szene: heim ? heim.id : '', merker: {} });
  }
  return liste;
}

function schreib(eintrag, name, text) {
  if (eintrag.merker[name] === text) return;
  eintrag.merker[name] = text;
  if (text === null) eintrag.el.style.removeProperty(name);
  else eintrag.el.style.setProperty(name, text);
}
const px = (zahl) => `${Math.round(zahl * 10) / 10}px`;

// Projects one world point; returns { x, y, tief } in CSS px and metres in
// front of the camera (negative or 0: behind it).
function projiziere(p, kamera, breite, hoehe) {
  v.set(p[0], p[1], p[2]);
  w.copy(v).applyMatrix4(kamera.matrixWorldInverse);
  const tief = -w.z;
  v.project(kamera);
  return { x: (v.x + 1) / 2 * breite, y: (1 - v.y) / 2 * hoehe, tief };
}

export function schreibe(liste, kamera, breite, hoehe, punkte, nah, welt) {
  const proMeter = (tief) => (tief > 0 ? hoehe / (2 * Math.tan((kamera.fov * Math.PI) / 360) * tief) * kamera.zoom : 0);
  for (const e of liste) {
    if (nah && !nah.has(e.szene)) continue;
    let punkt = punkte ? punkte[e.name] : null;
    if (typeof punkt === 'function') punkt = punkt(welt);
    if (!punkt) continue;
    let sicht;
    if (Array.isArray(punkt)) {
      const a = projiziere(punkt, kamera, breite, hoehe);
      sicht = a.tief > 0 && a.x > -0.2 * breite && a.x < 1.2 * breite && a.y > -0.2 * hoehe && a.y < 1.2 * hoehe;
      schreib(e, '--kn-ax', px(a.x));
      schreib(e, '--kn-ay', px(a.y));
      schreib(e, '--kn-am', String(Math.round(proMeter(a.tief) * 100) / 100));
    } else if (punkt.lo && punkt.ru) {
      const a = projiziere(punkt.lo, kamera, breite, hoehe);
      const b = projiziere(punkt.ru, kamera, breite, hoehe);
      sicht = a.tief > 0 && b.tief > 0 && b.x > -0.2 * breite && a.x < 1.2 * breite && b.y > -0.2 * hoehe && a.y < 1.2 * hoehe;
      schreib(e, '--kn-ax', px(Math.min(a.x, b.x)));
      schreib(e, '--kn-ay', px(Math.min(a.y, b.y)));
      schreib(e, '--kn-aw', px(Math.abs(b.x - a.x)));
      schreib(e, '--kn-ah', px(Math.abs(b.y - a.y)));
      schreib(e, '--kn-am', String(Math.round(proMeter(a.tief) * 100) / 100));
    } else {
      continue;
    }
    if (e.merker.sicht !== sicht) {
      e.merker.sicht = sicht;
      e.el.toggleAttribute('data-kn-sicht', sicht);
    }
  }
}

export function loesche(liste) {
  for (const e of liste) {
    for (const name of ['--kn-ax', '--kn-ay', '--kn-aw', '--kn-ah', '--kn-am']) schreib(e, name, null);
    e.el.removeAttribute('data-kn-sicht');
    e.merker = {};
  }
}
