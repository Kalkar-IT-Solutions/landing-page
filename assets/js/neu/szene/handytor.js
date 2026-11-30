// The phone that stands in the field like a barn door at the end of the
// ride: upright, its screen to the camera, rounded corners, on a wooden
// sill with two struts behind it. On its screen a status bar with the
// sign > and a grid of tiles in the colours of the apps (Kalkar IT,
// Kalkar Kompakt, Busclear, Panzergefecht, Landbote, Gemarkung,
// Streuwerk); the real icons, the questions and the form stand over it as
// HTML (anchor tor-schirm). The screen glows (group tor).

import { TOR } from 'kn/szene/plan';
import { F, PROJEKT0 } from 'kn/szene/palette';
import { lage } from 'kn/szene/geo';

// A rounded rectangle as a three.js Shape, middle at (0, 0).
function rund(THREE, b, h, r) {
  const s = new THREE.Shape();
  const x = -b / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + b - r, y);
  s.quadraticCurveTo(x + b, y, x + b, y + r);
  s.lineTo(x + b, y + h - r);
  s.quadraticCurveTo(x + b, y + h, x + b - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Builds the phone into welt.statisch. Returns { schirm } (its rectangle).
export function baueHandytor(welt) {
  const { THREE } = welt;
  const s = welt.statisch;
  const { x, z, b, h, tiefe, unten } = TOR;
  const mitteY = unten + h / 2;
  // Body.
  const koerper = new THREE.ExtrudeGeometry(rund(THREE, b, h, 1.6), { depth: tiefe, bevelEnabled: false, curveSegments: 5 });
  koerper.translate(0, 0, -tiefe / 2);
  s.nimm(koerper, lage(x, mitteY, z), F.tinte);
  koerper.dispose();
  // Screen, a little in front of the body.
  const { b: sb, h: sh, y: sy, z: zs } = TOR.schirm;
  const tor = welt.material.gruppe('tor');
  const eigen = welt.material.gruppe('tor-kacheln', true);
  const schirm = new THREE.ShapeGeometry(rund(THREE, sb, sh, 1.1), 5);
  s.nimm(schirm, lage(x, sy, zs), F.schirm, tor);
  schirm.dispose();
  // Status bar with the sign >, the speaker slot above.
  const oben = sy + sh / 2;
  s.tafel(x - 1.1, oben + 0.18, x + 1.1, oben + 0.38, zs, F.retroDunkel);
  const zz = zs + 0.02;
  s.stab([x - 3.8, oben - 0.45, zz], [x - 3.45, oben - 0.7, zz], 0.13, F.deich, eigen);
  s.stab([x - 3.45, oben - 0.7, zz], [x - 3.8, oben - 0.95, zz], 0.13, F.deich, eigen);
  s.tafel(x + 2.6, oben - 0.8, x + 3.9, oben - 0.6, zz, F.retroHell, eigen);
  // Tiles in three columns: Kalkar IT first, then the six products.
  const farben = [F.weide, PROJEKT0 + 0, PROJEKT0 + 2, PROJEKT0 + 3, PROJEKT0 + 4, PROJEKT0 + 5, PROJEKT0 + 6];
  const k = 2.2;
  const luft = 0.75;
  const x0 = x - k - luft;
  const y0 = oben - 2.2 - k / 2;
  farben.forEach((farbe, i) => {
    const sp = i % 3;
    const re = Math.floor(i / 3);
    const kachel = new THREE.ShapeGeometry(rund(THREE, k, k, 0.55), 3);
    s.nimm(kachel, lage(x0 + sp * (k + luft), y0 - re * (k + luft), zz), farbe, eigen);
    kachel.dispose();
  });
  // A dock at the bottom, the bar to go home.
  s.tafel(x - sb / 2 + 0.5, sy - sh / 2 + 0.9, x + sb / 2 - 0.5, sy - sh / 2 + 2.6, zs + 0.01, F.retroDunkel);
  s.tafel(x - 1.6, sy - sh / 2 + 0.35, x + 1.6, sy - sh / 2 + 0.5, zs + 0.01, F.retroHell, eigen);
  // Sill and struts, like a barn door standing in the field.
  s.quader(x, 0, z, b + 1.6, unten + 0.1, 1.6, F.holzDunkel, 0, F.holz);
  for (const dx of [-b / 2 + 1.4, b / 2 - 1.4]) {
    s.stab([x + dx, 0, z - 5], [x + dx, h * 0.62, z - tiefe / 2 - 0.1], 0.32, F.holzDunkel);
  }
  return { schirm: TOR.schirm };
}
