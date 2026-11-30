// The relics by the way, as layouts/_partials/neu/altlast.html draws them:
// a grey program window with an error and one button, the same window
// with the rows of a list, a tube monitor on a small table, a stack of
// floppy disks with one leaning against it, a modem on a box with a
// curled cable. Generic shapes only: no logo, no surface and no name of
// any maker. They stand big, as in the drawings, at the rear edge of the
// way (PLAN.altlasten); the old web page hangs on the farm shop's sign
// (bauten.js).

import { PLAN, KRONE } from 'kn/szene/plan';
import { F } from 'kn/szene/palette';

// The grey window of the nineties: bevelled frame, dark title bar, a box
// to close it. Its middle at x, its lower edge at y, facing the camera.
function fenster(s, x, y, z, b, h) {
  const x0 = x - b / 2, x1 = x + b / 2, y1 = y + h;
  s.quader(x, y, z - 0.08, b + 0.06, h + 0.06, 0.12, F.retroDunkel);
  s.tafel(x0, y, x1 - 0.03, y1, z, F.retroHell);
  s.tafel(x0 + 0.03, y, x1, y1 - 0.03, z + 0.005, F.retroDunkel);
  s.tafel(x0 + 0.03, y + 0.03, x1 - 0.03, y1 - 0.03, z + 0.01, F.retro);
  s.tafel(x0 + 0.06, y1 - 0.24, x1 - 0.06, y1 - 0.06, z + 0.015, F.tinte);
  s.tafel(x1 - 0.22, y1 - 0.21, x1 - 0.09, y1 - 0.09, z + 0.02, F.retro);
  return { x0, x1, y1, z: z + 0.02 };
}

function programmfenster(s, x, z, liste) {
  const y = KRONE + 0.8;
  s.quader(x, KRONE, z - 0.1, 0.12, 0.85, 0.12, F.tinte);
  const f = fenster(s, x, y, z, 2.2, 1.35);
  if (liste) {
    for (let k = 0; k < 5; k += 1) {
      const yy = f.y1 - 0.42 - k * 0.16;
      s.tafel(f.x0 + 0.12, yy, f.x1 - 0.12, yy + 0.11, f.z, k % 2 ? F.retroHell : F.papier);
      s.tafel(f.x0 + 0.17, yy + 0.03, f.x0 + 0.17 + [0.62, 0.84, 0.52, 0.76, 0.7][k], yy + 0.08, f.z + 0.005, F.retroDunkel);
    }
    return;
  }
  // The error: a round sign with a cross, two lines, the button.
  s.zylinder(f.x0 + 0.38, y + 0.8, f.z + 0.02, 0.17, 0.03, 14, F.sonne, 0, 'z');
  s.stab([f.x0 + 0.3, y + 0.72, f.z + 0.04], [f.x0 + 0.46, y + 0.88, f.z + 0.04], 0.04, F.papier);
  s.stab([f.x0 + 0.3, y + 0.88, f.z + 0.04], [f.x0 + 0.46, y + 0.72, f.z + 0.04], 0.04, F.papier);
  s.tafel(f.x0 + 0.7, y + 0.86, f.x0 + 2.0, y + 0.94, f.z, F.retroDunkel);
  s.tafel(f.x0 + 0.7, y + 0.7, f.x0 + 1.7, y + 0.78, f.z, F.retroDunkel);
  s.tafel(x - 0.34, y + 0.16, x + 0.34, y + 0.44, f.z, F.retroDunkel);
  s.tafel(x - 0.34, y + 0.18, x + 0.32, y + 0.44, f.z + 0.005, F.retroHell);
  s.tafel(x - 0.31, y + 0.19, x + 0.31, y + 0.41, f.z + 0.01, F.retro);
  s.tafel(x - 0.1, y + 0.27, x + 0.1, y + 0.33, f.z + 0.015, F.tinte);
}

function monitor(s, x, z) {
  const y = KRONE;
  // Table.
  s.quader(x, y + 0.82, z, 1.6, 0.08, 0.8, F.holz);
  for (const dx of [-0.7, 0.7]) s.quader(x + dx, y, z, 0.08, 0.82, 0.7, F.holzDunkel);
  // The tube: a deep box with a rounded front, the screen with an error.
  const yb = y + 0.9;
  s.quader(x, yb, z - 0.12, 0.7, 0.12, 0.5, F.retroDunkel);
  s.quader(x, yb + 0.12, z - 0.25, 0.9, 0.75, 0.6, F.retro);
  s.quader(x, yb + 0.08, z + 0.05, 1.32, 1.05, 0.5, F.retro, 0, F.retroHell, F.retro);
  const zf = z + 0.31;
  s.tafel(x - 0.54, yb + 0.2, x + 0.54, yb + 1.02, zf, F.tinte);
  s.tafel(x - 0.34, yb + 0.36, x + 0.34, yb + 0.86, zf + 0.01, F.retro);
  s.tafel(x - 0.34, yb + 0.75, x + 0.34, yb + 0.86, zf + 0.015, F.retroDunkel);
  s.zylinder(x - 0.2, yb + 0.58, zf + 0.02, 0.07, 0.02, 10, F.sonne, 0, 'z');
  s.tafel(x - 0.08, yb + 0.6, x + 0.24, yb + 0.64, zf + 0.02, F.retroDunkel);
  s.tafel(x - 0.08, yb + 0.5, x + 0.12, yb + 0.54, zf + 0.02, F.retroDunkel);
  s.tafel(x + 0.48, yb + 0.12, x + 0.54, yb + 0.16, zf, F.kern, 0.9);
}

function disketten(s, x, z) {
  const y = KRONE;
  const versatz = [0, 0.05, -0.04, 0.03, -0.02, 0.04];
  for (let k = 0; k < 6; k += 1) {
    const yy = y + k * 0.13;
    s.quader(x + versatz[k], yy, z, 0.95, 0.12, 0.95, k % 2 ? F.tinte : F.retroDunkel);
    s.tafel(x + versatz[k] - 0.18, yy + 0.02, x + versatz[k] + 0.18, yy + 0.1, z + 0.48, F.retro);
  }
  // One leaning against the stack, label to the camera.
  const lx = x + 0.95;
  const neig = -0.26;
  const p = (u, v) => [lx + u + Math.sin(-neig) * v, y + Math.cos(neig) * v, z + 0.2];
  s.viereck(p(-0.46, 0), p(0.46, 0), p(0.46, 0.92), p(-0.46, 0.92), F.tinte);
  const q = (u, v) => { const a = p(u, v); a[2] += 0.02; return a; };
  s.viereck(q(-0.24, 0.6), q(0.24, 0.6), q(0.24, 0.92), q(-0.24, 0.92), F.retro);
  s.viereck(q(-0.34, 0.06), q(0.34, 0.06), q(0.34, 0.46), q(-0.34, 0.46), F.papier);
  const r = (u, v) => { const a = p(u, v); a[2] += 0.03; return a; };
  s.viereck(r(-0.26, 0.32), r(0.2, 0.32), r(0.2, 0.37), r(-0.26, 0.37), F.retroDunkel);
}

function modem(s, x, z) {
  const y = KRONE;
  s.quader(x, y, z, 1.2, 0.75, 0.7, F.holz, 0, F.holzDunkel);
  s.quader(x, y + 0.75, z, 1.45, 0.34, 0.8, F.retro, 0, F.retroHell);
  for (let k = 0; k < 6; k += 1) {
    s.tafel(x - 0.58 + k * 0.2, y + 0.88, x - 0.48 + k * 0.2, y + 0.95, z + 0.41, k === 0 || k === 3 ? F.sonne : F.retroDunkel, k === 0 || k === 3 ? 0.9 : 0);
  }
  // The curled cable down the side.
  const pts = [];
  for (let k = 0; k <= 14; k += 1) {
    const t = k / 14;
    pts.push([x + 0.75 + Math.sin(t * Math.PI * 5) * 0.12, y + 0.9 - t * 0.9, z + 0.1 + Math.cos(t * Math.PI * 5) * 0.06]);
  }
  for (let k = 0; k + 1 < pts.length; k += 1) s.stab(pts[k], pts[k + 1], 0.05, F.tinte);
}

const BAUER = {
  programmfenster: (s, x, z) => programmfenster(s, x, z, false),
  liste: (s, x, z) => programmfenster(s, x, z, true),
  monitor,
  disketten,
  modem,
};

// Builds the relics of PLAN.altlasten into welt.statisch. A relic with a
// board of its own (third value true) gets a sign post right behind it,
// PLAN.pfosten above the crown: its head is the anchor of the board.
export function baueAltlasten(welt) {
  for (const [art, x, schild] of PLAN.altlasten) {
    const bau = BAUER[art];
    if (bau) bau(welt.statisch, x, PLAN.altlastZ);
    if (schild) welt.statisch.quader(x, KRONE, PLAN.altlastZ - 0.45, 0.12, PLAN.pfosten, 0.12, F.holzDunkel);
  }
  return welt;
}
