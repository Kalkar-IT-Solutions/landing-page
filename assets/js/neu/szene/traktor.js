// The tractor of the ride, with the parts and proportions of
// layouts/_partials/neu/traktor.html (1 unit of the drawing is 2 cm). It
// grows with `ausbau` from the old-timer to the modern machine:
//
//   0.05 to 0.15  mudguards and head lights
//   0.15 to 0.25  roll bar, it goes up in the cab from 0.30
//   0.30 to 0.45  cab with glass, roof and a display
//   0.50 to 0.62  wide tyres (rear r 0.76 -> 0.92 m, width 0.35 -> 0.6 m;
//                 front r 0.40 -> 0.56 m), spokes become discs
//   0.64 to 0.74  exhaust at the cab instead of the old one, work lights
//   0.76 to 0.84  beacon and GPS aerial
//   0.86 to 0.94  willow green runs over the paint from the back to the
//                 front, the rims turn golden
//   0.95 to 1.00  front weight, light bar, the sign > on the bonnet
//
// It is one geometry and one draw call: every part that grows, turns or
// smokes is a part of the material (material.js). The wheels turn with
// the way; the old-timer rocks with them; standing in a stop it chugs
// (smoke from the exhaust, a little bob) by the clock the stage gives it.
// At night head lights, light bar and work lights glow, with a faint
// cone of light (one more draw call).

import * as THREE from 'three';
import { KRONE, TRAKTOR } from 'kn/szene/plan';
import { F } from 'kn/szene/palette';
import { Sammler, lage, setzen, anteil } from 'kn/szene/geo';
import { bauer, bauerImFenster } from 'kn/szene/leute';

const R0 = 0.76;      // rear wheel, old
const R1 = 0.92;      // rear wheel, wide
const W0 = 0.35;
const W1 = 0.6;
const V0 = 0.40;      // front wheel
const V1 = 0.56;
const VX = 2.2;       // front axle
const HZ = 0.78;      // rear track (half)
const VZ = 0.55;      // front track (half)
const HEBEN = R1 - R0; // the body rises with the wide tyres

const wachs = (a, von, bis) => setzen(anteil(a, von, bis));

// A wheel at (x, r) on the side z: tyre, and on the near side the rim with
// spokes and hub. Facing +z.
function rad(s, x, r, w, z, speichen) {
  s.zylinder(x, r, z, r, w, 16, F.tinte, 0, 'z');
  if (!speichen) return;
  const zf = z + w / 2 + 0.01;
  const ri = r * 0.6;
  for (let k = 0; k < 16; k += 1) {
    const a = (k / 16) * Math.PI * 2;
    const b = ((k + 1) / 16) * Math.PI * 2;
    const p = (ang, rr) => [x + Math.cos(ang) * rr, r + Math.sin(ang) * rr, zf];
    s.viereck(p(a, ri - 0.07), p(b, ri - 0.07), p(b, ri), p(a, ri), F.felge);
  }
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    s.stab([x, r, zf], [x + Math.cos(a) * (ri - 0.04), r + Math.sin(a) * (ri - 0.04), zf], 0.05, F.felge);
  }
  s.zylinder(x, r, zf + 0.02, r * 0.18, 0.05, 10, F.tinte, 0, 'z');
}

// The disc that fills the rim of a wide wheel (grows in its plane).
function scheibe(s, x, r, w, z) {
  s.zylinder(x, r, z + w / 2 + 0.005, r * 0.6, 0.012, 16, F.felge, 0, 'z');
}

// Builds the tractor into welt.bewegt and returns
//   gruppe                       the THREE.Group, origin at the contact
//                                point of the rear wheel
//   setze(x, ausbau, zustand)    x: where it stands along the dyke; ausbau:
//                                0 old-timer to 1 modern; zustand: { nacht,
//                                fahrend (0 to 1), motor (0 to 1, idling),
//                                zeit (s, the clock of the idling) }
//   dach()                       the world point above its roof
export function baueTraktor(welt) {
  const mat = welt.material;
  const T = mat.traktorTeile;
  const s = new Sammler();
  const licht = mat.gruppe('licht');
  const display = mat.gruppe('display', true);
  const rundum = mat.gruppe('rundum', true);

  // ---- The body: frame, engine, bonnet, seat, steering, axles, farmer ----
  const koerper = T.teil([0, 0, 0]);
  s.alsTeil(koerper, () => {
    s.quader(1.12, 0.84, 0, 2.64, 0.24, 0.56, F.tinte);
    s.quader(1.54, 0.62, 0, 1.32, 0.38, 0.6, F.tinte);
    s.quader(1.58, 1.0, 0, 1.64, 0.72, 0.72, F.traktorAlt, 0, F.traktorAlt);
    s.viereck([2.403, 1.06, -0.3], [2.403, 1.06, 0.3], [2.403, 1.66, 0.3], [2.403, 1.66, -0.3], F.tinte);
    for (let k = 0; k < 4; k += 1) s.viereck([2.41, 1.12 + k * 0.13, -0.26], [2.41, 1.12 + k * 0.13, 0.26], [2.41, 1.17 + k * 0.13, 0.26], [2.41, 1.17 + k * 0.13, -0.26], F.retroDunkel);
    // Tank and dashboard between bonnet and seat.
    s.quader(0.58, 1.0, 0, 0.36, 0.62, 0.6, F.traktorAlt);
    // Foot plates, seat, backrest.
    s.quader(0.2, 0.98, 0, 1.2, 0.06, 1.2, F.tinte);
    s.quader(0.02, 1.38, 0, 0.5, 0.2, 0.5, F.tinte);
    s.quader(0.02, 1.58, 0, 0.56, 0.1, 0.5, F.tinte);
    s.quader(-0.24, 1.58, 0, 0.1, 0.5, 0.46, F.tinte);
    // Steering column and wheel.
    s.stab([0.72, 1.62, 0], [0.46, 2.1, 0], 0.07, F.tinte);
    s.nimm(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 12), lage(0.46, 2.1, 0, 0, 0, 0.5), F.tinte);
    // Hitch, rear axle housing, front axle.
    s.quader(-0.5, 0.55, 0, 0.5, 0.18, 0.4, F.tinte);
    s.zylinder(0, R0, 0, 0.13, 1.25, 10, F.tinte, 0, 'z');
    s.quader(VX, V0 - 0.06, 0, 0.16, 0.14, 1.0, F.tinte);
    // The farmer at the wheel, from the old-timer to the cab.
    bauer(s);
  });

  // ---- Wheels: tyre, rim with spokes (near side), the disc ----
  const hintenNah = T.teil([0, R0, HZ], true);
  s.alsTeil(hintenNah, () => rad(s, 0, R0, W0, HZ, true));
  const hintenFern = T.teil([0, R0, -HZ], true);
  s.alsTeil(hintenFern, () => rad(s, 0, R0, W0, -HZ, false));
  const vornNah = T.teil([VX, V0, VZ], true);
  s.alsTeil(vornNah, () => rad(s, VX, V0, 0.22, VZ, true));
  const vornFern = T.teil([VX, V0, -VZ], true);
  s.alsTeil(vornFern, () => rad(s, VX, V0, 0.22, -VZ, false));
  const hintenScheibe = T.teil([0, R0, HZ], true);
  s.alsTeil(hintenScheibe, () => scheibe(s, 0, R0, W0, HZ));
  const vornScheibe = T.teil([VX, V0, VZ], true);
  s.alsTeil(vornScheibe, () => scheibe(s, VX, V0, 0.22, VZ));

  // ---- What grows on ----
  const kotfluegel = T.teil([0, R0, 0]);
  s.alsTeil(kotfluegel, () => {
    for (const z of [HZ, -HZ]) {
      for (let k = 0; k < 9; k += 1) {
        const a = Math.PI * (0.06 + (0.88 * k) / 9);
        const b = Math.PI * (0.06 + (0.88 * (k + 1)) / 9);
        const r = R0 + 0.12;
        const p = (ang, rr, zz) => [Math.cos(ang) * rr, R0 + Math.sin(ang) * rr, zz];
        s.viereck(p(a, r, z + 0.24), p(b, r, z + 0.24), p(b, r, z - 0.24), p(a, r, z - 0.24), F.traktorAlt);
        s.viereck(p(a, r - 0.02, z + 0.24), p(b, r - 0.02, z + 0.24), p(b, r + 0.1, z + 0.24), p(a, r + 0.1, z + 0.24), F.traktorAlt);
      }
    }
  });
  const scheinwerfer = T.teil([2.42, 1.52, 0]);
  s.alsTeil(scheinwerfer, () => {
    for (const z of [0.27, -0.27]) {
      s.zylinder(2.42, 1.52, z, 0.11, 0.14, 10, F.tinte, 0, 'x');
      s.tafel(2.49, 1.44, 2.49, 1.6, z, F.retroHell);
      s.viereck([2.492, 1.43, z - 0.08], [2.492, 1.43, z + 0.08], [2.492, 1.61, z + 0.08], [2.492, 1.61, z - 0.08], F.retroHell, licht);
    }
  });
  const buegel = T.teil([-0.36, 1.56, 0]);
  s.alsTeil(buegel, () => {
    for (const z of [0.52, -0.52]) {
      s.quader(-0.36, 1.56, z, 0.09, 1.2, 0.09, F.tinte);
      s.quader(-0.16, 2.72, z, 0.48, 0.08, 0.08, F.tinte);
    }
    s.quader(-0.36, 2.72, 0, 0.09, 0.08, 1.12, F.tinte);
  });
  const kabine = T.teil([0.2, 1.6, 0]);
  s.alsTeil(kabine, () => {
    const form = new THREE.Shape([[-0.4, 1.6], [0.96, 1.6], [0.96, 2.08], [0.6, 2.92], [-0.4, 2.92]].map(([a, b]) => new THREE.Vector2(a, b)));
    const g = new THREE.ExtrudeGeometry(form, { depth: 1.24, bevelEnabled: false });
    g.translate(0, 0, -0.62);
    s.nimm(g, null, F.glas);
    g.dispose();
    // Frame: posts at the corners, the sill, the roof.
    for (const z of [0.6, -0.6]) {
      s.stab([-0.4, 1.6, z], [-0.4, 2.92, z], 0.09, F.tinte);
      s.stab([0.96, 1.6, z], [0.96, 2.08, z], 0.09, F.tinte);
      s.stab([0.96, 2.08, z], [0.6, 2.92, z], 0.09, F.tinte);
      s.stab([0.12, 1.6, z], [0.12, 2.92, z], 0.07, F.tinte);
      s.stab([-0.4, 1.62, z], [0.96, 1.62, z], 0.09, F.tinte);
    }
    s.quader(0.12, 2.9, 0, 1.3, 0.16, 1.38, F.traktorAlt);
    // The display by the front post, seen through the glass.
    s.tafel(0.42, 1.92, 0.78, 2.16, 0.63, F.tinte);
    s.tafel(0.45, 1.95, 0.75, 2.13, 0.635, F.schirm, display);
    bauerImFenster(s, 0.625);
  });
  const auspuffAlt = T.teil([1.9, 1.72, 0.12]);
  s.alsTeil(auspuffAlt, () => {
    s.zylinder(1.9, 1.72, 0.12, 0.06, 0.76, 8, F.tinte);
    s.zylinder(1.9, 2.48, 0.12, 0.09, 0.08, 8, F.tinte);
  });
  // The new exhaust stands beside the bonnet: its pipe goes down to the
  // frame, held by a bracket, so it does not float.
  const auspuffNeu = T.teil([1.04, 0.98, 0.56]);
  s.alsTeil(auspuffNeu, () => {
    s.zylinder(1.04, 0.98, 0.56, 0.065, 2.04, 8, F.metall);
    s.zylinder(1.04, 3.0, 0.56, 0.08, 0.08, 8, F.tinte);
    s.quader(1.04, 1.5, 0.46, 0.08, 0.06, 0.2, F.tinte);
  });
  const arbeitslicht = T.teil([0.64, 3.0, 0]);
  s.alsTeil(arbeitslicht, () => {
    for (const z of [0.5, -0.5]) s.quader(0.68, 3.02, z, 0.12, 0.12, 0.2, F.tinte, licht, F.tinte, F.retroHell, licht);
  });
  const rundumTeil = T.teil([-0.32, 3.06, 0.42]);
  s.alsTeil(rundumTeil, () => s.quader(-0.32, 3.06, 0.42, 0.18, 0.2, 0.18, F.sonne, rundum));
  const gps = T.teil([0.1, 3.06, 0]);
  s.alsTeil(gps, () => {
    s.quader(0.1, 3.06, 0, 0.06, 0.18, 0.06, F.tinte);
    s.nimm(new THREE.SphereGeometry(0.2, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), lage(0.1, 3.22, 0, 0, 0, 0, 1, 0.5, 1), F.retroHell);
  });
  const frontgewicht = T.teil([2.5, 1.0, 0]);
  s.alsTeil(frontgewicht, () => {
    s.quader(2.62, 0.8, 0, 0.24, 0.46, 0.66, F.tinte);
    for (let k = 0; k < 3; k += 1) s.tafel(2.52, 0.86 + k * 0.13, 2.72, 0.9 + k * 0.13, 0.331, F.retroDunkel);
  });
  const leiste = T.teil([2.32, 1.72, 0]);
  s.alsTeil(leiste, () => s.quader(2.32, 1.72, 0, 0.24, 0.08, 0.62, F.tinte, 0, F.tinte, F.retroHell, licht));
  const zeichen = T.teil([1.42, 1.36, 0.37]);
  s.alsTeil(zeichen, () => {
    s.stab([1.3, 1.56, 0.37], [1.54, 1.36, 0.37], 0.09, F.papier);
    s.stab([1.54, 1.36, 0.37], [1.3, 1.16, 0.37], 0.09, F.papier);
  });

  // ---- Smoke: three flat discs ----
  const QUELLE = [1.9, 2.6, 0.12];
  const qualm = [0, 1, 2].map(() => {
    const i = T.teil(QUELLE);
    s.alsTeil(i, () => s.zylinder(QUELLE[0], QUELLE[1], QUELLE[2], 0.16, 0.04, 10, F.fern, 0, 'z'));
    T.setzeTeil(i, 0);
    return i;
  });

  const gruppe = new THREE.Group();
  gruppe.name = 'traktor';
  const netz = new THREE.Mesh(s.baue(), mat.traktor);
  netz.frustumCulled = false;
  gruppe.add(netz);

  // Cones of light at night, from the head lights and the light bar.
  const g = new Sammler();
  const kegelGruppe = mat.gruppe('licht-kegel');
  for (const z of [0.27, -0.27]) g.lichtkegel([2.5, 1.52, z], [1, -0.13, 0.02 * Math.sign(z)], 7.5, 1.7, 14, F.kern, F.aus, kegelGruppe);
  const kegelNetz = new THREE.Mesh(g.baue(), mat.glimmen);
  kegelNetz.frustumCulled = false;
  kegelNetz.renderOrder = 2;
  gruppe.add(kegelNetz);

  gruppe.position.set(0, KRONE, TRAKTOR.z);
  welt.bewegt.add(gruppe);

  let x = 0;
  let a = 0;
  let hebung = 0;
  const schub = [0, 0, 0];

  function setze(nx, ausbau, zu = {}) {
    x = nx;
    a = ausbau;
    gruppe.position.x = x;
    const nacht = zu.nacht || 0;
    const gross = wachs(a, 0.5, 0.62);
    hebung = HEBEN * gross;
    const rh = R0 + (R1 - R0) * gross;
    const rv = V0 + (V1 - V0) * gross;
    // Bob: the old-timer rocks with its wheels; idling, by the clock.
    const alt = 1 - anteil(a, 0.5, 0.66);
    const motor = zu.motor || 0;
    // Idling it chugs visibly: 3.5 cm at 4 Hz (about 2 px at the desk).
    const wippen = 0.014 * alt * Math.sin((x / rh) * 3) * (zu.fahrend || 0)
      + 0.035 * motor * Math.sin((zu.zeit || 0) * Math.PI * 8);
    const oben = hebung + wippen;
    const o = [0, oben, 0];
    T.setzeTeil(koerper, 1, 0, o);
    kegelNetz.position.y = oben;
    // Wheels.
    const sr = rh / R0;
    const sw = 1 + (W1 / W0 - 1) * gross;
    const sv = rv / V0;
    const svw = 1 + (0.35 / 0.22 - 1) * gross;
    const dh = -x / rh;
    const dv = -x / rv;
    T.setzeTeil(hintenNah, [sr, sr, sw], dh, [0, hebung, 0]);
    T.setzeTeil(hintenFern, [sr, sr, sw], dh, [0, hebung, 0]);
    T.setzeTeil(vornNah, [sv, sv, svw], dv, [0.04 * gross, hebung, 0]);
    T.setzeTeil(vornFern, [sv, sv, svw], dv, [0.04 * gross, hebung, 0]);
    T.setzeTeil(hintenScheibe, [sr * gross, sr * gross, sw], dh, [0, hebung, 0]);
    T.setzeTeil(vornScheibe, [sv * gross, sv * gross, svw], dv, [0.04 * gross, hebung, 0]);
    // Growing parts; their pivots ride with the body.
    const kf = wachs(a, 0.05, 0.15);
    T.setzeTeil(kotfluegel, [kf * sr, kf * sr, kf * (0.85 + 0.25 * gross)], 0, [0, hebung, 0]);
    T.setzeTeil(scheinwerfer, wachs(a, 0.05, 0.15), 0, o);
    // A part squashed flat to a plane would flicker against what lies in
    // that plane (the cab on the bonnet, the old exhaust in the bonnet's
    // top): hidden parts shrink to nothing instead.
    const hoch = (k) => (k > 0.001 ? [1, k, 1] : 0);
    T.setzeTeil(buegel, hoch(wachs(a, 0.15, 0.25) * (1 - anteil(a, 0.3, 0.36))), 0, o);
    T.setzeTeil(kabine, hoch(wachs(a, 0.3, 0.45)), 0, o);
    T.setzeTeil(auspuffAlt, hoch(1 - anteil(a, 0.62, 0.68)), 0, o);
    T.setzeTeil(auspuffNeu, hoch(wachs(a, 0.66, 0.74)), 0, o);
    T.setzeTeil(arbeitslicht, wachs(a, 0.66, 0.74), 0, o);
    T.setzeTeil(rundumTeil, wachs(a, 0.76, 0.84), 0, o);
    T.setzeTeil(gps, wachs(a, 0.76, 0.84), 0, o);
    T.setzeTeil(frontgewicht, wachs(a, 0.95, 1), 0, o);
    T.setzeTeil(leiste, wachs(a, 0.95, 1), 0, o);
    T.setzeTeil(zeichen, wachs(a, 0.95, 0.995), 0, o);
    // Paint: the edge runs from the back to the front.
    const lack = anteil(a, 0.86, 0.94);
    mat.traktorUniforms.uLack.value = lack > 0 ? -1.2 + lack * 4.2 : -1000;
    // Smoke: from the old exhaust, later from the one at the cab, never
    // from the air in between: while the exhausts are changed (0.64 to
    // 0.70) there is none. Driving, the puffs follow the way; idling, the
    // clock.
    const neu = a >= 0.7 ? 1 : 0;
    const quelle = [QUELLE[0] + (1.04 - QUELLE[0]) * neu, QUELLE[1] + (3.12 - QUELLE[1]) * neu + oben, QUELLE[2] + (0.56 - QUELLE[2]) * neu];
    const fahrend = zu.fahrend || 0;
    const tausch = a > 0.64 && a < 0.7 ? 0 : 1;
    const staerke = tausch * Math.max(motor, fahrend * (0.35 + 0.65 * alt));
    const phase = motor > fahrend ? (zu.zeit || 0) * 0.9 : x / 1.6;
    for (let k = 0; k < 3; k += 1) {
      const f = (((phase + k / 3) % 1) + 1) % 1;
      const groesse = staerke * Math.sin(Math.PI * f) * (0.7 + 2.2 * f);
      schub[0] = quelle[0] - QUELLE[0] - 0.9 * f;
      schub[1] = quelle[1] - QUELLE[1] + 1.5 * f;
      schub[2] = quelle[2] - QUELLE[2];
      T.setzeTeil(qualm[k], groesse > 0.02 ? groesse : 0, 0, schub);
    }
    // Lights.
    mat.setzeGruppe('licht', nacht * 0.95);
    mat.setzeGruppe('licht-kegel', nacht * 0.3 * kf);
    mat.setzeGruppe('display', wachs(a, 0.38, 0.45) * (0.55 + 0.45 * nacht));
    mat.setzeGruppe('rundum', nacht * 0.8);
  }

  // The point above the middle of its roof, for the boards on it.
  function dach() {
    const h = 2.55 + (3.06 - 2.55) * wachs(a, 0.3, 0.45) + 0.28 * wachs(a, 0.76, 0.84);
    return [x + 0.5, KRONE + hebung + h + 0.35, TRAKTOR.z];
  }

  setze(0, 0, {});
  return { gruppe, setze, dach };
}
