// The ride in numbers, for the stage (package A) and for anyone who needs
// to know where the tractor stands: how it rolls out before a stop and
// drives off after it, and where the camera has to stand so that the
// tractor is at a given share of the screen's width. No three.js, no DOM.
// Foundation (Fundament 2); szene/plan.js and szene/kamera.js may use it.
//
//   ausrollen(t)                    1 - (1 - t)^2, the curve before a stop
//   anfahren(t)                     t^2, the curve after it
//   imHalt(p, halt)                 p lies in the stop [von, bis]
//   traktorWeg(p, { tx0, tx1, txHalt, halt, vEin, vAus })
//                                   x of the tractor at progress p of a scene:
//                                   from tx0 to tx1 without a stop; with one it
//                                   rolls out to txHalt by halt[0], stands until
//                                   halt[1], then drives off to tx1. vEin, vAus:
//                                   its speed where the scene begins and ends,
//                                   in m per unit of p; given, the curves are
//                                   cubic (Hermite) and meet those speeds, so
//                                   the tractor neither shoots into a stop nor
//                                   sprints away from it. Without them the old
//                                   curves (linear, ausrollen, anfahren).
//   hermite(t, x0, x1, s0, s1)      cubic from x0 to x1 with the slopes s0, s1
//                                   (per unit of t), held monotone
//   anteilWeg(p, { u, uHalt, halt })
//                                   the share of the width at which the
//                                   tractor's middle stands: u while driving
//                                   (default 1/3), easing to uHalt for the stop
//   sichtbreite(fovSenkrecht, seiten, abstand)
//                                   width in metres the camera sees at a distance
//   kameraMitte(tx, u, breiteM)     the x the camera looks at, so the tractor at
//                                   tx stands at share u of a view breiteM wide
//   startKamera(tx, { tx0, u0, u1, breiteM })
//                                   the start: the camera stands while the
//                                   tractor drives in from u0 (0.15 at the desk,
//                                   more on a phone, so the tractor is whole)
//                                   until it reaches u1 (1/3); from there it
//                                   follows. Over 3 m around that point the
//                                   camera takes up the tractor's speed
//                                   smoothly instead of all at once.
//                                   Returns { cx, u }

const klemme = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

export const ausrollen = (t) => 1 - (1 - klemme(t)) ** 2;
export const anfahren = (t) => klemme(t) ** 2;

export function imHalt(p, halt) {
  return !!halt && p >= halt[0] && p <= halt[1];
}

// Slopes beyond these would make the curve run backwards (Fritsch and
// Carlson: alpha^2 + beta^2 <= 9 with alpha, beta the slopes over the chord).
export function hermite(t, x0, x1, s0, s1) {
  const L = x1 - x0;
  if (Math.abs(L) < 1e-6) return x0;
  let a = Math.max(0, s0 / L);
  let b = Math.max(0, s1 / L);
  const n = Math.hypot(a, b);
  if (n > 3) { a *= 3 / n; b *= 3 / n; }
  const k = klemme(t);
  const k2 = k * k;
  const k3 = k2 * k;
  return x0 + L * ((3 * k2 - 2 * k3) + a * (k3 - 2 * k2 + k) + b * (k3 - k2));
}

export function traktorWeg(p, { tx0, tx1, txHalt = null, halt = null, vEin = null, vAus = null }) {
  const t = klemme(p);
  if (!halt || txHalt === null) {
    if (vEin === null && vAus === null) return tx0 + (tx1 - tx0) * t;
    const L = tx1 - tx0;
    return hermite(t, tx0, tx1, vEin === null ? L : vEin, vAus === null ? L : vAus);
  }
  const [von, bis] = halt;
  if (t < von) {
    const s = vEin === null ? 2 * (txHalt - tx0) : vEin * von;
    return hermite(t / von, tx0, txHalt, s, 0);
  }
  if (t <= bis) return txHalt;
  if (bis >= 1) return txHalt;
  const s = vAus === null ? 2 * (tx1 - txHalt) : vAus * (1 - bis);
  return hermite((t - bis) / (1 - bis), txHalt, tx1, 0, s);
}

export function anteilWeg(p, { u = 1 / 3, uHalt = null, halt = null }) {
  if (!halt || uHalt === null) return u;
  const t = klemme(p);
  const [von, bis] = halt;
  if (t < von) return u + (uHalt - u) * ausrollen(von > 0 ? t / von : 1);
  if (t <= bis) return uHalt;
  return uHalt + (u - uHalt) * anfahren(bis < 1 ? (t - bis) / (1 - bis) : 0);
}

export function sichtbreite(fovSenkrecht, seiten, abstand) {
  return 2 * abstand * Math.tan((fovSenkrecht * Math.PI) / 360) * seiten;
}

export function kameraMitte(tx, u, breiteM) {
  return tx + (0.5 - u) * breiteM;
}

const UEBERGABE = 1.5;
export function startKamera(tx, { tx0 = 0, u0 = 0.15, u1 = 1 / 3, breiteM }) {
  const stand = kameraMitte(tx0, u0, breiteM);
  // Way of the tractor until it reaches u1 while the camera stands.
  const d1 = (u1 - u0) * breiteM;
  const e = (tx - tx0) - (d1 - UEBERGABE);
  let cx;
  if (e <= 0) cx = stand;
  else if (e >= 2 * UEBERGABE) cx = stand + e - UEBERGABE;
  else {
    // The camera's speed rises from 0 to the tractor's as smoothstep over
    // 2 * UEBERGABE of way; this is its integral, so there is no knick.
    const k = e / (2 * UEBERGABE);
    cx = stand + 2 * UEBERGABE * (k * k * k - (k * k * k * k) / 2);
  }
  return { cx, u: 0.5 - (cx - tx) / breiteM };
}
