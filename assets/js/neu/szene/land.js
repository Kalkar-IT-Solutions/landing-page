// The land the ride crosses: flat ground in strips of meadow and ploughed
// field (the furrows are drawn by the material), a ditch with pollard
// willows, the dyke with the way on its crown and the foreland on the
// camera's side. Far away: the church tower with its stepped gable house,
// the town hall of Kalkar, a row of poplars and the roofs of villages,
// all after the silhouettes of Horizont (silhouetten.js). Far land fades
// into the haze (material.js), which is what draws the horizon.

import { PLAN, FLUR } from 'kn/szene/plan';
import { F } from 'kn/szene/palette';
import { Sammler, zufall } from 'kn/szene/geo';
import { SILHOUETTEN } from 'kn/szene/silhouetten';
import { RATHAUS_FARBIG } from 'kn/szene/rathaus';

const SPALTEN = 72;   // fields along x, 10 m each
const REIHEN = 22;    // fields along z, 15 m each
const START = 20261101;
const GRABEN = -70;
// Where the pitch of the club lies across the ditch (plan.js, platz and its
// surround): no water and no willows there.
const PLATZ = [PLAN.orte.platz[0] - 29, PLAN.orte.platz[0] + 29];

// The ground in bands of fields; where a building stands, meadow.
function boden(s) {
  const { x0, x1, z0, z1, saum } = PLAN.welt;
  // The hem: one sheet of meadow a little below the ground, wider than the
  // land on three sides. Where the fields end, it goes on into the haze.
  s.viereck([x0 - saum, -0.15, z1], [x0 - saum, -0.15, z0 + saum], [x1 + saum, -0.15, z0 + saum], [x1 + saum, -0.15, z1], F.wiese);
  s.viereck([x0 - saum, -0.15, z1 - saum * 3], [x0 - saum, -0.15, z1], [x1 + saum, -0.15, z1], [x1 + saum, -0.15, z1 - saum * 3], F.wiese);
  const dx = (x1 - x0) / SPALTEN;
  const dz = (z0 - z1) / REIHEN;
  const wuerfel = zufall(START);
  // Rows in bands of 30 to 60 m depth, each band cut into strips of 30 to
  // 60 m width, meadow and field in turn. The first rows, under and beside
  // the dyke, are meadow.
  let reihe = 0;
  while (reihe < REIHEN) {
    const tief = reihe < 3 ? 3 - reihe : Math.min(REIHEN - reihe, 2 + Math.floor(wuerfel() * 3));
    const wiese = reihe < 3;
    let spalte = 0;
    let acker = wuerfel() < 0.5;
    while (spalte < SPALTEN) {
      const weit = wiese ? SPALTEN : Math.min(SPALTEN - spalte, 3 + Math.floor(wuerfel() * 4));
      const farbe = wiese || !acker ? F.wiese : F.acker;
      for (let r = reihe; r < reihe + tief; r += 1) {
        for (let c = spalte; c < spalte + weit; c += 1) {
          const xa = x0 + c * dx;
          const xb = xa + dx;
          const zb = z0 - r * dz;
          const za = zb - dz;
          s.viereck([xa, 0, za], [xa, 0, zb], [xb, 0, zb], [xb, 0, za], farbe);
        }
      }
      spalte += weit;
      acker = !acker;
    }
    reihe += tief;
  }
  // The ditch the willows stand by, broken where the pitch lies.
  for (const [xa, xb] of [[x0, PLATZ[0]], [PLATZ[1], x1]]) {
    s.viereck([xa, 0.03, GRABEN - 1], [xa, 0.03, GRABEN + 1], [xb, 0.03, GRABEN + 1], [xb, 0.03, GRABEN - 1], F.glas);
  }
}

function deich(s) {
  const { x0, x1, z0, saum } = PLAN.welt;
  const { profil, abschnitte, vorland } = PLAN.deich;
  const dx = (x1 - x0) / abschnitte;
  // Slope, shoulder, way, shoulder, slope.
  const farben = [F.deich, F.deich, F.weg, F.deich, F.deich];
  for (let i = 0; i < abschnitte; i += 1) {
    const xa = x0 + i * dx;
    const xb = xa + dx;
    for (let k = 0; k < profil.length - 1; k += 1) {
      const [za, ya] = profil[k];
      const [zb, yb] = profil[k + 1];
      s.viereck([xa, ya, za], [xa, yb, zb], [xb, yb, zb], [xb, ya, za], farben[k]);
    }
  }
  // Foreland, from the foot of the dyke towards the camera.
  const fuss = profil[profil.length - 1][0];
  s.viereck([x0, vorland, fuss], [x0, vorland, z0 + saum], [x1, vorland, z0 + saum], [x1, vorland, fuss], F.wiese);
}

// A field way across the dyke at x (the crossing of the signpost): down
// the land side into the fields, down the water side into the foreland.
function feldweg(s, x) {
  const b = 1.6;
  const { profil } = PLAN.deich;
  const h = 0.04;
  s.viereck([x - b, h, -60], [x - b, h, profil[0][0]], [x + b, h, profil[0][0]], [x + b, h, -60], F.weg);
  for (const k of [0, profil.length - 2]) {
    const [za, ya] = profil[k];
    const [zb, yb] = profil[k + 1];
    s.viereck([x - b, ya + h, za], [x - b, yb + h, zb], [x + b, yb + h, zb], [x + b, ya + h, za], F.weg);
  }
  s.viereck([x - b, 0.55, profil[profil.length - 1][0]], [x - b, 0.55, 16], [x + b, 0.55, 16], [x + b, 0.55, profil[profil.length - 1][0]], F.weg);
}

// Far shapes: flat outlines of Horizont, extruded 0.3 m.
function ferne(s) {
  const o = PLAN.orte;
  const kirche = SILHOUETTEN.kirchturm;
  // The tower of the silhouette is 126 units high; here about 34 m.
  // Church and town hall of Kalkar in their brick, softened by the haze.
  s.umriss(kirche.umrisse, o.kirchturm[0], 0, o.kirchturm[1], 34 / 126, F.ziegel, 0.3);
  // The town hall in the colours of the Kalkar Kompakt icon: its layers in
  // the icon's order, each a hand's breadth in front of the one before; the
  // brick body carries the depth.
  RATHAUS_FARBIG.forEach((schicht, i) => {
    s.umriss(schicht.umrisse, o.rathaus[0], 0, o.rathaus[1] + i * 0.08, 15 / 66.7, F[schicht.farbe], schicht.farbe === 'ziegel' ? 0.3 : 0);
  });
  s.umriss(kirche.umrisse, o.kirchturmFern[0], 0, o.kirchturmFern[1], 30 / 126, F.dach, 0.3, 0, true);
  const [pa, pb, pz] = o.pappeln;
  const pap = SILHOUETTEN.pappeln;
  // The poplars of the silhouette stand about 100 units wide and 108 high: 16 m.
  for (let x = pa; x <= pb; x += 30) s.umriss(pap.umrisse, x, 0, pz + ((x / 30) % 2) * 6, 16 / 108, F.laub, 0);
  s.umriss(pap.umrisse, -60, 0, -175, 14 / 108, F.laub, 0, 0, true);
  s.umriss(pap.umrisse, 520, 0, -185, 15 / 108, F.laub, 0);
}

// Villages behind the fields: small houses whose windows light up one
// after the other at dusk (aGlut below 1).
function doerfer(s) {
  const wuerfel = zufall(START + 7);
  const gruppen = [[70, -175, 4], [150, -190, 3], [250, -170, 4], [318, -185, 3], [372, -165, 4], [412, -180, 5], [470, -168, 4], [530, -185, 3]];
  for (const [gx, gz, n] of gruppen) {
    for (let i = 0; i < n; i += 1) {
      const x = gx + (i - n / 2) * 11 + wuerfel() * 4;
      const z = gz - wuerfel() * 14;
      const b = 7 + wuerfel() * 4;
      const t = 6 + wuerfel() * 2;
      const h = 3 + wuerfel() * 2.5;
      s.satteldach(x, 0, z, b, t, h, 2.6 + wuerfel() * 1.4, F.putz, wuerfel() < 0.6 ? F.ziegel : F.dach, 0.3);
      const fenster = 1 + Math.floor(wuerfel() * 3);
      for (let k = 0; k < fenster; k += 1) {
        const fx = x - b / 2 + (k + 0.7) * (b / (fenster + 0.4));
        const fy = 1.2 + (wuerfel() < 0.5 ? 0 : 1.6);
        s.tafel(fx - 0.5, fy, fx + 0.5, fy + 0.9, z + t / 2 + 0.03, F.glas, 0.25 + wuerfel() * 0.75);
      }
    }
  }
}

// Pollard willows along the ditch: one InstancedMesh of the Horizont
// silhouette, flat, leaning a little with the wind (material.js).
function weiden(welt) {
  const { THREE: T } = welt;
  const s = new Sammler();
  s.umriss(SILHOUETTEN.kopfweide.umrisse, 0, 0, 0, 0.066, F.laub, 0);
  const wuerfel = zufall(START + 3);
  const orte = [];
  for (let x = -110; x <= 590; x += 8 + wuerfel() * 5) {
    if (x > FLUR.x0 - 8 && x < FLUR.x0 + FLUR.breite * 7 + 8) continue;
    if (x > PLATZ[0] && x < PLATZ[1]) continue;
    orte.push([x, GRABEN + 2 + wuerfel() * 2.5, 0.8 + wuerfel() * 0.35, wuerfel() < 0.4]);
  }
  // A closer row by a field ditch at noon (scene heimnetz), and two at the start.
  for (let x = 88; x <= 126; x += 7 + wuerfel() * 3) orte.push([x, -26 - wuerfel() * 2, 0.75 + wuerfel() * 0.2, wuerfel() < 0.5]);
  for (const x of [-12, 3, 41]) orte.push([x, -30 - wuerfel() * 3, 0.85, x === 3]);
  const netz = new T.InstancedMesh(s.baue(), welt.material.flaeche, orte.length);
  const m = new T.Matrix4();
  const dreh = new T.Matrix4();
  orte.forEach(([x, z, k, spiegel], i) => {
    // Mirrored by a half turn about y, not by a negative scale: that would
    // turn the winding and shade the tree as if it faced away from the sun.
    m.makeScale(k, k, 1);
    if (spiegel) m.premultiply(dreh.makeRotationY(Math.PI));
    m.setPosition(x, 0, z);
    netz.setMatrixAt(i, m);
  });
  netz.instanceMatrix.needsUpdate = true;
  netz.frustumCulled = false;
  netz.name = 'weiden';
  welt.szene.add(netz);
  welt.beimSparen(() => { netz.count = Math.ceil(orte.length * 0.6); });
  return netz;
}

// Ground, dyke, far shapes and willows. Called once by the stage before
// the places are built.
export function baueLand(welt) {
  const s = welt.statisch;
  boden(s);
  deich(s);
  feldweg(s, PLAN.orte.feldweg);
  ferne(s);
  doerfer(s);
  weiden(welt);
}
