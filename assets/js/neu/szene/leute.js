// People of the ride: figures of a few blocks, 1.75 m tall, in the flat
// tones of the palette. The farmer sits on the tractor (traktor.js); the
// people by the way stand at the rear edge of the way, facing the camera,
// and say what bothers them in a speech bubble (a board of the page with
// data-kn-anker="leute-<name>", see layouts/_partials/neu/blase.html).

import * as THREE from 'three';
import { PLAN, KRONE } from 'kn/szene/plan';
import { F } from 'kn/szene/palette';
import { lage } from 'kn/szene/geo';

// The people by the way: name (the anchor leute-<name>), x, and their
// clothes. They stand a little behind the relics, clear of the way.
export const LEUTE = [
  { name: 'heimnetz', x: 101, hemd: F.ziegel, hose: F.tinte, haar: F.holzDunkel, winkt: true },
  { name: 'betrieb', x: 159, hemd: F.landbote, hose: F.tinte, muetze: F.sonne },
  { name: 'verein', x: 199.5, hemd: F.weide, hose: F.tinte, haar: F.dach, winkt: true },
];
const Z = -3.2;

const kopfGeo = new THREE.SphereGeometry(0.13, 8, 6);

function kopf(s, x, y, z, { haar, muetze }) {
  s.nimm(kopfGeo, lage(x, y, z), F.haut);
  if (muetze !== undefined && muetze !== null) {
    s.quader(x, y + 0.06, z, 0.29, 0.1, 0.29, muetze);
    s.quader(x + 0.16, y + 0.06, z, 0.16, 0.03, 0.26, muetze);
  } else if (haar !== undefined && haar !== null) {
    s.quader(x - 0.02, y + 0.03, z, 0.28, 0.13, 0.28, haar);
  }
}

// A person standing on (x, y, z), facing +z. `winkt`: the near arm raised,
// as if speaking with the hands.
// They are drawn a third larger than life (K), or beside barns and halls
// they would be lost.
const K = 1.35;
export function stehend(s, x, y, z, { hemd = F.landbote, hose = F.tinte, haar = F.holzDunkel, muetze = null, winkt = false } = {}) {
  const p = (dx, dy, dz) => [x + dx * K, y + dy * K, z + dz * K];
  for (const dz of [0.1, -0.1]) s.quader(x, y, z + dz * K, 0.15 * K, 0.84 * K, 0.15 * K, hose);
  s.quader(x, y + 0.84 * K, z, 0.26 * K, 0.6 * K, 0.42 * K, hemd);
  s.stab(p(0, 1.4, -0.25), p(0.02, 0.86, -0.27), 0.1 * K, hemd);
  if (winkt) s.stab(p(0, 1.4, 0.25), p(0.18, 1.78, 0.3), 0.1 * K, hemd);
  else s.stab(p(0, 1.4, 0.25), p(0.02, 0.86, 0.27), 0.1 * K, hemd);
  const k = p(0, 1.6, 0);
  s.nimm(kopfGeo, lage(k[0], k[1], k[2], 0, 0, 0, K), F.haut);
  if (muetze !== null) {
    s.quader(k[0], k[1] + 0.06 * K, k[2], 0.29 * K, 0.1 * K, 0.29 * K, muetze);
    s.quader(k[0] + 0.16 * K, k[1] + 0.06 * K, k[2], 0.16 * K, 0.03 * K, 0.26 * K, muetze);
  } else if (haar !== null) {
    s.quader(k[0] - 0.02 * K, k[1] + 0.03 * K, k[2], 0.28 * K, 0.13 * K, 0.28 * K, haar);
  }
}

// The farmer on the seat of the tractor, in the tractor's own frame (x 0
// is the rear axle, y up from the ground under the old tyres): hands on
// the steering wheel, feet on the foot plates, a cap in willow green.
export function bauer(s) {
  const hemd = F.landbote;
  const hose = F.tinte;
  for (const dz of [0.11, -0.11]) {
    s.quader(0.2, 1.68, dz, 0.46, 0.16, 0.15, hose);
    s.stab([0.42, 1.78, dz], [0.52, 1.02, dz], 0.13, hose);
  }
  s.stab([-0.02, 1.7, 0], [0.04, 2.28, 0], 0.4, hemd);
  for (const dz of [0.22, -0.22]) s.stab([0.05, 2.2, dz], [0.42, 2.06, dz * 0.6], 0.1, hemd);
  kopf(s, 0.06, 2.46, 0, { muetze: F.weide });
}

// The farmer as seen through the near pane of the cab, whose glass is not
// see-through: shoulders, head and cap laid flat on the pane (z), in the
// same place as the figure behind it.
export function bauerImFenster(s, z) {
  s.tafel(-0.16, 1.96, 0.26, 2.3, z, F.landbote);
  s.nimm(new THREE.CircleGeometry(0.13, 10), lage(0.06, 2.46, z + 0.001), F.haut);
  s.tafel(-0.08, 2.5, 0.2, 2.6, z + 0.002, F.weide);
  s.tafel(0.2, 2.5, 0.32, 2.53, z + 0.002, F.weide);
}

export function baueLeute(welt) {
  const s = welt.statisch;
  for (const l of LEUTE) {
    stehend(s, l.x, KRONE, Z, l);
    PLAN.anker[`leute-${l.name}`] = [l.x, KRONE + 2.2 * K + 0.2, Z];
  }
  return welt;
}
