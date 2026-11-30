// The buildings and things by the way, in the order of the ride: posts of
// the poster, the signpost at the crossing, the house (its front comes
// off for the section of the subscription), the farm with its shop, the
// clubhouse with pitch and flood lights, the hall with PV, the house with
// its wallbox, the radio mast, the workshop, the milestones, the mill,
// the beech with its bench. Flat tones, two per surface (material.js);
// everything goes into welt.statisch, what moves is a part (welt.teil).
// The places (szene/orte/) call these and animate what they return.

import { F } from 'kn/szene/palette';
import { KRONE, PLAN } from 'kn/szene/plan';
import { lage } from 'kn/szene/geo';
import { SILHOUETTEN } from 'kn/szene/silhouetten';

const BOGEN = Math.PI / 180;

// A window: glass with a frame line under it; `glut` as in material.js.
function fenster(s, x, y, z, b, h, glut = 0.8) {
  s.tafel(x - b / 2 - 0.08, y - 0.12, x + b / 2 + 0.08, y, z, F.papier);
  s.tafel(x - b / 2, y, x + b / 2, y + h, z, F.glas, glut);
  s.tafel(x - 0.03, y, x + 0.03, y + h, z + 0.01, F.papier);
}

// A flat ring arc in the plane z: radius r, thickness d, from a0 to a1 (degrees).
function bogen(s, cx, cy, z, r, d, a0, a1, n, farbe, glut = 0) {
  for (let k = 0; k < n; k += 1) {
    const a = (a0 + ((a1 - a0) * k) / n) * BOGEN;
    const b = (a0 + ((a1 - a0) * (k + 1)) / n) * BOGEN;
    const ri = r - d / 2;
    const ra = r + d / 2;
    s.viereck(
      [cx + Math.cos(a) * ri, cy + Math.sin(a) * ri, z], [cx + Math.cos(b) * ri, cy + Math.sin(b) * ri, z],
      [cx + Math.cos(b) * ra, cy + Math.sin(b) * ra, z], [cx + Math.cos(a) * ra, cy + Math.sin(a) * ra, z],
      farbe, glut,
    );
  }
}

// A PV panel tilted towards the camera, its lower edge at (x, y, z).
function pv(s, x, y, z, b, t, neig, farbe = F.tinte, glut = 0) {
  const dy = Math.sin(neig * BOGEN) * t;
  const dz = Math.cos(neig * BOGEN) * t;
  s.viereck([x - b / 2, y, z], [x + b / 2, y, z], [x + b / 2, y + dy, z - dz], [x - b / 2, y + dy, z - dz], farbe, glut);
  s.stab([x - b / 2 + 0.1, y - 0.3, z - dz * 0.6], [x - b / 2 + 0.1, y + dy * 0.6, z - dz * 0.6], 0.06, F.metall);
}

// ---- Start and crossing ----

// The poster at the start: its board is HTML (anchor hero-plakat, the head
// of its posts PLAN.pfosten above the crown) and brings its two posts
// along as HTML too (.kn-plakat__beine, base.css), so they come and go
// with it and never stand bare. Here only its foot in the grass.
export function bauePlakat(welt, x) {
  welt.statisch.quader(x, KRONE, -2.4, 3.6, 0.08, 0.5, F.deich);
}

// The signpost with three arms, all pointing ahead (the stations lie ahead).
// Its post reaches PLAN.pfosten, where the HTML board stands; the arms
// sit at the top of it.
export function baueWegweiser(welt, x) {
  const s = welt.statisch;
  const z = -2.4;
  const hp = PLAN.pfosten;
  s.quader(x, KRONE, z, 0.16, hp, 0.16, F.holzDunkel);
  s.quader(x, KRONE + hp, z, 0.24, 0.06, 0.24, F.holzDunkel);
  [hp - 0.35, hp - 0.78, hp - 1.21].forEach((y, i) => {
    const l = 1.55 - i * 0.1;
    const x0 = x + 0.08;
    const x1 = x0 + l;
    const yo = KRONE + y;
    const h = 0.32;
    const zf = z + 0.1;
    s.viereck([x0, yo - h / 2, zf], [x1, yo - h / 2, zf], [x1 + 0.22, yo, zf], [x0, yo + h / 2, zf], F.holz);
    s.dreieck([x0, yo + h / 2, zf], [x1 + 0.22, yo, zf], [x1, yo + h / 2, zf], F.holz);
    s.quader(x0 + l / 2, yo - h / 2, z + 0.06, l, h, 0.06, F.holzDunkel);
  });
}

// Sheep of the dyke silhouette, grazing behind the dyke.
export function baueSchafe(welt, x, z) {
  welt.statisch.umriss(SILHOUETTEN.schafe.umrisse, x, 0, z, 0.032, F.papier, 0.5);
}

// ---- The house (zuhause, abo) ----

// The house at (x, z): 9 x 6 m, two storeys, gable roof with the ridge
// along x. Its front is a part: it lifts away for the section, and the
// rooms behind it glow by the building blocks of the subscription
// (groups abo-<wert>). Returns { wand, ringe, mitte }.
export function baueWohnhaus(welt, x, z) {
  const s = welt.statisch;
  const T = welt.material.welt;
  const g = (name) => welt.material.gruppe(`abo-${name}`);
  const b = 9;
  const t = 6;
  const h = 4.8;
  const f = 2.6;
  const x0 = x - b / 2;
  const x1 = x + b / 2;
  const zv = z + t / 2;
  const zh = z - t / 2;
  // Walls but the front: back, sides, gables.
  s.tafel(x0, 0, x1, h, zh, F.putz);
  s.viereck([x0, 0, zh], [x0, 0, zv], [x0, h, zv], [x0, h, zh], F.putz);
  s.viereck([x1, 0, zv], [x1, 0, zh], [x1, h, zh], [x1, h, zv], F.putz);
  s.dreieck([x0, h, zv], [x0, h, zh], [x0, h + f, z], F.putz);
  s.dreieck([x1, h, zh], [x1, h, zv], [x1, h + f, z], F.putz);
  // Roof, with eaves.
  const ue = 0.45;
  const ya = h - ue * (f / (t / 2));
  s.viereck([x0 - ue, ya, zv + ue], [x1 + ue, ya, zv + ue], [x1 + ue, h + f, z], [x0 - ue, h + f, z], F.ziegel);
  s.viereck([x1 + ue, ya, zh - ue], [x0 - ue, ya, zh - ue], [x0 - ue, h + f, z], [x1 + ue, h + f, z], F.ziegel);
  s.quader(x + 2.6, h + f - 0.9, z - 0.6, 0.6, 1.6, 0.6, F.ziegel);
  // The roof window (sicherung), and PV on the front slope (smarthome).
  const neig = Math.atan(f / (t / 2));
  const aufDach = (u, v) => [x + u, h + v * Math.sin(neig), zv - v * Math.cos(neig) + 0.04];
  {
    const a = aufDach(1.0, 1.0); const c = aufDach(2.0, 1.0); const d = aufDach(2.0, 2.2); const e = aufDach(1.0, 2.2);
    s.viereck(a, c, d, e, F.glas, g('sicherung'));
  }
  for (let i = 0; i < 4; i += 1) {
    const u0 = -3.9 + i * 1.15;
    const a = aufDach(u0, 0.5); const c = aufDach(u0 + 1.05, 0.5); const d = aufDach(u0 + 1.05, 2.6); const e = aufDach(u0, 2.6);
    s.viereck(a, c, d, e, F.tinte, g('smarthome'));
  }
  // Inside: floors, walls between the rooms, the rooms' back walls glow.
  const zi = zh + 0.06;
  s.quader(x, 2.35, z, b - 0.1, 0.18, t - 0.2, F.weg);
  s.quader(x - 1.6, 0, z - 0.4, 0.12, 2.35, t - 1.2, F.retroHell);
  s.quader(x + 0.4, 2.53, z - 0.4, 0.12, h - 2.53, t - 1.2, F.retroHell);
  s.tafel(x0 + 0.1, 0, x - 1.66, 2.35, zi, F.weg, g('wlan'));
  s.tafel(x - 1.54, 0, x1 - 0.1, 2.35, zi, F.weg, g('telefon'));
  s.tafel(x0 + 0.1, 2.53, x + 0.34, h, zi, F.weg, 0.7);
  s.tafel(x + 0.46, 2.53, x1 - 0.1, h, zi, F.weg, g('computer'));
  // The router in the hall, a sofa, the desk with the person at it, the
  // person with the phone (people.html).
  s.quader(x - 3.2, 1.2, zi + 0.4, 0.5, 0.12, 0.3, F.tinte);
  s.quader(x + 1.6, 0, zi + 0.6, 2.2, 0.5, 0.8, F.ziegel);
  s.quader(x + 1.6, 0, zi + 0.25, 2.2, 0.9, 0.2, F.ziegel);
  s.umriss(SILHOUETTEN.stehend.umrisse, x + 3.6, 0, zi + 1.4, 0.026, F.tinte, 0.12);
  s.umriss(SILHOUETTEN.handy.umrisse, x + 3.6, 0, zi + 1.42, 0.026, F.schirm, 0.04, g('handy'));
  s.umriss(SILHOUETTEN.sitzend.umrisse, x + 1.4, 2.53, zi + 1.2, 0.024, F.tinte, 0.12);
  s.umriss(SILHOUETTEN.laptop.umrisse, x + 1.4, 2.53, zi + 1.22, 0.024, F.schirm, 0.04, g('computer'));
  // The front: a part that lifts away (scale in y about its foot).
  const wand = T.teil([x, 0, zv]);
  s.alsTeil(wand, () => {
    s.tafel(x0, 0, x1, h, zv, F.putz);
    s.tafel(x0, h - 0.18, x1, h, zv + 0.02, F.papier);
    s.tafel(x - 2.85, 0, x - 1.85, 2.15, zv + 0.02, F.holz);
    fenster(s, x - 3.75, 0.95, zv + 0.02, 0.7, 1.0, g('wlan'));
    fenster(s, x + 0.4, 0.9, zv + 0.02, 1.3, 1.15, g('telefon'));
    fenster(s, x + 2.9, 0.9, zv + 0.02, 1.3, 1.15, g('handy'));
    fenster(s, x - 2.4, 3.0, zv + 0.02, 1.1, 1.1, 0.75);
    fenster(s, x + 2.4, 3.0, zv + 0.02, 1.1, 1.1, g('computer'));
  });
  // Hedge, path, letter box, carport with the wallbox (smarthome).
  s.quader(x - 3.2, 0, zv + 5.2, 4.6, 1.1, 0.8, F.laub);
  s.quader(x + 3.1, 0, zv + 5.2, 4.4, 1.1, 0.8, F.laub);
  s.viereck([x - 2.85, 0.03, zv], [x - 1.85, 0.03, zv], [x - 1.85, 0.03, zv + 5.6], [x - 2.85, 0.03, zv + 5.6], F.weg);
  s.quader(x - 0.6, 0, zv + 5.4, 0.08, 1.0, 0.08, F.tinte);
  s.quader(x - 0.6, 1.0, zv + 5.4, 0.42, 0.36, 0.28, F.ziegel);
  const cx = x1 + 2.2;
  for (const [dx, dz] of [[-1.5, 2.2], [1.5, 2.2], [-1.5, -2.2], [1.5, -2.2]]) s.quader(cx + dx, 0, z + dz, 0.12, 2.5, 0.12, F.metall);
  s.quader(cx, 2.5, z, 3.4, 0.14, 5.0, F.dach);
  s.quader(cx - 1.38, 0.9, z - 1.2, 0.28, 0.46, 0.16, F.retroHell, 0, F.retroHell, F.retroHell);
  s.tafel(cx - 1.32, 1.1, cx - 1.22, 1.2, z - 1.1, F.glas, g('smarthome'));
  // WLAN rings from the roof out over the garden: three arcs, each a part.
  const mitte = [x + 0.6, h + f + 0.2, zv + 0.9];
  const ringe = [2.2, 4.2, 6.2].map((r) => {
    const i = T.teil(mitte);
    s.alsTeil(i, () => bogen(s, mitte[0], mitte[1], mitte[2], r, 0.2, 20, 160, 20, F.weide));
    T.setzeTeil(i, 0);
    return i;
  });
  return { wand, ringe, mitte };
}

// ---- The farm (betrieb) ----

// A house with half-hipped gables (Krüppelwalm), ridge along x.
function krueppelwalm(s, x, z, b, t, h, f, wand, dach, fensterGlut) {
  const x0 = x - b / 2, x1 = x + b / 2, zv = z + t / 2, zh = z - t / 2;
  s.quader(x, 0, z, b, h, t, wand);
  const knie = 0.62;          // share of the roof height the gable wall reaches
  const yk = h + f * knie;
  const ein = (t / 2) * (1 - knie);   // the hip at the top
  const yr = h + f;
  // Gable walls up to the knee.
  for (const [xa, s1, s2] of [[x0, zv, zh], [x1, zh, zv]]) {
    s.viereck([xa, h, s1], [xa, h, s2], [xa, yk, z + (s2 > z ? ein : -ein)], [xa, yk, z + (s1 > z ? ein : -ein)], wand);
  }
  const ue = 0.35;
  const ya = h - ue * (f / (t / 2));
  // Long roof faces, then the small hips at both ends.
  s.viereck([x0 - ue, ya, zv + ue], [x1 + ue, ya, zv + ue], [x1 - ein * 0.9, yr, z], [x0 + ein * 0.9, yr, z], dach);
  s.viereck([x1 + ue, ya, zh - ue], [x0 - ue, ya, zh - ue], [x0 + ein * 0.9, yr, z], [x1 - ein * 0.9, yr, z], dach);
  s.dreieck([x0 - ue * 0.6, yk - 0.1, z + ein + 0.2], [x0 - ue * 0.6, yk - 0.1, z - ein - 0.2], [x0 + ein * 0.9, yr, z], dach);
  s.dreieck([x1 + ue * 0.6, yk - 0.1, z - ein - 0.2], [x1 + ue * 0.6, yk - 0.1, z + ein + 0.2], [x1 - ein * 0.9, yr, z], dach);
  for (let i = 0; i < 4; i += 1) fenster(s, x0 + 1.4 + i * ((b - 2.8) / 3), 1.0, zv + 0.02, 0.9, 1.0, fensterGlut[i % fensterGlut.length]);
}

// The farm: house with half-hipped gables, the barn across with its big
// roof and gate, two silos. Returns nothing that moves.
export function baueHof(welt, x, z) {
  const s = welt.statisch;
  krueppelwalm(s, x - 13, z + 4, 10, 8, 3.6, 4.2, F.ziegel, F.dach, [0.9, 0.5, 0.7, 0.35]);
  // The barn: across, long roof down to low eaves, wooden gate.
  const bx = x + 2;
  const bz = z - 2;
  s.satteldach(bx, 0, bz, 16, 12, 4.2, 5.2, F.holzDunkel, F.dach, 0.6);
  s.tafel(bx - 2.2, 0, bx + 2.2, 3.8, bz + 6.02, F.holz);
  s.stab([bx - 2.1, 0.1, bz + 6.05], [bx + 2.1, 3.7, bz + 6.05], 0.14, F.holzDunkel);
  s.stab([bx - 2.1, 3.7, bz + 6.05], [bx + 2.1, 0.1, bz + 6.05], 0.14, F.holzDunkel);
  s.tafel(bx - 6.2, 2.4, bx - 4.8, 3.2, bz + 6.02, F.glas, 0.4);
  // Silos.
  for (const [dx, r, h] of [[12.5, 2.0, 11], [17.2, 1.7, 9.5]]) {
    s.zylinder(x + dx, 0, z - 4, r, h, 12, F.metall);
    s.nimm(new welt.THREE.ConeGeometry(r * 1.04, 1.4, 12), lage(x + dx, h + 0.7, z - 4), F.dach);
  }
  // A tractor trailer and bales by the barn: only shapes.
  s.zylinder(bx + 9.5, 0.75, bz + 5, 0.75, 1.2, 10, F.acker, 0, 'z');
  s.zylinder(bx + 11.2, 0.75, bz + 5.6, 0.75, 1.2, 10, F.acker, 0, 'z');
}

// The farm shop by the way: a stand with an awning, crates, and the sign
// of 3 x 2 m with the old web page that becomes a new one. Returns the
// parts { alt, neu: [kopf, bild, zeilen, knopf] }.
export function baueHofladen(welt, x, z) {
  const s = welt.statisch;
  const T = welt.material.welt;
  // Stand: table, awning in stripes, crates with produce.
  s.quader(x - 3.6, 0, z, 3.2, 0.95, 1.2, F.holz);
  for (let i = 0; i < 4; i += 1) {
    const x0 = x - 5.2 + i * 0.8;
    s.viereck([x0, 2.3, z + 0.9], [x0 + 0.8, 2.3, z + 0.9], [x0 + 0.8, 2.6, z - 0.6], [x0, 2.6, z - 0.6], i % 2 ? F.papier : F.ziegel);
  }
  for (const dx of [-5.1, -2.1]) s.quader(x + dx, 0, z + 0.7, 0.1, 2.35, 0.1, F.holzDunkel);
  [[F.sonne, -4.6], [F.laub, -3.6], [F.ziegel, -2.6]].forEach(([farbe, dx]) => {
    s.quader(x + dx, 0.95, z + 0.1, 0.7, 0.3, 0.5, F.holzDunkel);
    s.quader(x + dx, 1.25, z + 0.1, 0.6, 0.12, 0.4, farbe);
  });
  // The sign on two posts, the board 3 x 2 m from 2.6 m up.
  const y0 = 2.6;
  const zf = z + 0.12;
  for (const dx of [-1.35, 1.35]) s.quader(x + dx, 0, z, 0.14, y0 + 2.1, 0.14, F.holzDunkel);
  s.quader(x, y0, z, 3.2, 2.15, 0.12, F.retroDunkel);
  s.tafel(x - 1.5, y0 + 0.05, x + 1.5, y0 + 2.05, zf - 0.01, F.papier);
  const mitte = [x, y0 + 1.05, zf];
  // The old page: grey head line, a title, a counter, a barrier.
  const alt = T.teil(mitte);
  s.alsTeil(alt, () => {
    s.tafel(x - 1.5, y0 + 1.75, x + 1.5, y0 + 2.05, zf, F.retro);
    s.tafel(x - 0.9, y0 + 1.42, x + 0.9, y0 + 1.6, zf, F.tinte);
    s.tafel(x + 0.15, y0 + 0.7, x + 1.3, y0 + 1.1, zf, F.tinte);
    for (let k = 0; k < 5; k += 1) s.tafel(x + 0.24 + k * 0.21, y0 + 0.8, x + 0.38 + k * 0.21, y0 + 1.0, zf + 0.01, F.kern);
    s.tafel(x - 1.3, y0 + 0.3, x - 0.1, y0 + 0.55, zf, F.kern);
    for (let k = 0; k < 4; k += 1) s.viereck([x - 1.25 + k * 0.3, y0 + 0.3, zf + 0.01], [x - 1.1 + k * 0.3, y0 + 0.3, zf + 0.01], [x - 0.98 + k * 0.3, y0 + 0.55, zf + 0.01], [x - 1.13 + k * 0.3, y0 + 0.55, zf + 0.01], F.tinte);
  });
  // The new page in four steps: head line, picture, three lines, button.
  const neu = [
    () => { s.tafel(x - 1.5, y0 + 1.78, x + 1.5, y0 + 2.05, zf + 0.02, F.tinte); s.tafel(x - 1.35, y0 + 1.86, x - 0.75, y0 + 1.96, zf + 0.03, F.papier); },
    () => s.tafel(x - 1.35, y0 + 0.95, x - 0.05, y0 + 1.65, zf + 0.02, F.glas),
    () => { for (let k = 0; k < 3; k += 1) s.tafel(x + 0.1, y0 + 1.5 - k * 0.22, x + (k === 2 ? 0.9 : 1.35), y0 + 1.58 - k * 0.22, zf + 0.02, F.tinte); },
    () => s.tafel(x + 0.1, y0 + 0.3, x + 1.0, y0 + 0.6, zf + 0.02, F.weide),
  ].map((fn) => {
    const i = T.teil(mitte);
    s.alsTeil(i, fn);
    T.setzeTeil(i, 0);
    return i;
  });
  return { alt, neu };
}

// ---- The club (verein) ----

// The clubhouse: long flat house with a canopy, the flag mast, behind it
// the pitch with lines and goals and four flood lights (groups flutlicht-0
// to -3, with light cones in welt.glimmen). Returns { fahne }.
export function baueVereinsheim(welt, x, z, platz) {
  const s = welt.statisch;
  const T = welt.material.welt;
  const b = 16;
  const t = 8;
  const h = 4;
  s.quader(x, 0, z, b, h, t, F.putz, 0, F.dach);
  s.quader(x, h, z, b + 0.4, 0.3, t + 0.4, F.dach);
  // Canopy on posts over the front.
  s.quader(x - 2, 2.9, z + t / 2 + 1.1, 10, 0.18, 2.4, F.holzDunkel);
  for (const dx of [-6.8, -2, 2.8]) s.quader(x + dx, 0, z + t / 2 + 2.1, 0.14, 2.9, 0.14, F.holzDunkel);
  s.tafel(x - 3.2, 0, x - 1.6, 2.3, z + t / 2 + 0.02, F.holz);
  // Windows left and right of the door (x -3.2 to -1.6), none touching it.
  [-6.4, -4.6, 0.8, 3.6, 6.4].forEach((dx, i) => fenster(s, x + dx, 1.1, z + t / 2 + 0.02, 1.4, 1.0, [0.9, 0.6, 0.8, 0.45, 0.7][i]));
  s.quader(x + 5.5, h + 0.3, z - 1, 0.1, 1.2, 0.1, F.metall);
  s.zylinder(x + 5.5, h + 1.4, z - 0.85, [0.42, 0.42], 0.16, 12, F.retroHell, 0, 'z');
  // Flag mast with a flag that flutters with the wind (a part).
  const mx = x + b / 2 + 3;
  const mz = z + t / 2 + 2;
  s.zylinder(mx, 0, mz, [0.08, 0.05], 8.5, 6, F.papier);
  const fahne = T.teil([mx, 7.9, mz]);
  s.alsTeil(fahne, () => {
    s.tafel(mx + 0.06, 7.0, mx + 2.1, 8.3, mz, F.weide);
    s.tafel(mx + 0.06, 7.45, mx + 2.1, 7.85, mz + 0.01, F.papier);
  });
  // The pitch: 48 x 30 m, lines, goals. Its lines lie above the ditch's
  // water (y 0.03), which land.js leaves out under the pitch anyway.
  const [px, pz] = platz;
  const L = 48;
  const B = 30;
  const y = 0.035;
  const lin = (xa, za, xb, zb) => {
    const d = 0.14;
    if (Math.abs(xb - xa) > Math.abs(zb - za)) s.viereck([xa, y, za - d], [xa, y, za + d], [xb, y, zb + d], [xb, y, zb - d], F.papier);
    else s.viereck([xa - d, y, za], [xb - d, y, zb], [xb + d, y, zb], [xa + d, y, za], F.papier);
  };
  s.viereck([px - L / 2 - 3, 0.015, pz - B / 2 - 3], [px - L / 2 - 3, 0.015, pz + B / 2 + 3], [px + L / 2 + 3, 0.015, pz + B / 2 + 3], [px + L / 2 + 3, 0.015, pz - B / 2 - 3], F.deich);
  lin(px - L / 2, pz - B / 2, px + L / 2, pz - B / 2);
  lin(px - L / 2, pz + B / 2, px + L / 2, pz + B / 2);
  lin(px - L / 2, pz - B / 2, px - L / 2, pz + B / 2);
  lin(px + L / 2, pz - B / 2, px + L / 2, pz + B / 2);
  lin(px, pz - B / 2, px, pz + B / 2);
  for (const sgn of [-1, 1]) {
    const xr = px + sgn * L / 2;
    const xi = xr - sgn * 12;
    lin(xr, pz - 10, xi, pz - 10); lin(xr, pz + 10, xi, pz + 10); lin(xi, pz - 10, xi, pz + 10);
    // Goal: posts and bar.
    for (const dz of [-3.66, 3.66]) s.quader(xr, 0, pz + dz, 0.14, 2.44, 0.14, F.papier);
    s.quader(xr, 2.36, pz, 0.14, 0.14, 7.46, F.papier);
  }
  for (let k = 0; k < 16; k += 1) {
    const a = (k / 16) * Math.PI * 2; const c = ((k + 1) / 16) * Math.PI * 2;
    lin(px + Math.cos(a) * 9, pz + Math.sin(a) * 9, px + Math.cos(c) * 9, pz + Math.sin(c) * 9);
  }
  // Four flood lights, 12 m, with their cones of light.
  const ecken = [[-L / 2 - 2, B / 2 + 2], [L / 2 + 2, B / 2 + 2], [-L / 2 - 2, -B / 2 - 2], [L / 2 + 2, -B / 2 - 2]];
  const g = welt.glimmen;
  ecken.forEach(([dx, dz], i) => {
    const gx = px + dx;
    const gz = pz + dz;
    const gruppe = welt.material.gruppe(`flutlicht-${i}`);
    s.zylinder(gx, 0, gz, [0.22, 0.12], 12, 6, F.metall);
    s.quader(gx, 11.6, gz, 2.0, 0.9, 0.5, F.tinte, 0, F.tinte, F.retroHell, gruppe);
    const ziel = [px + dx * 0.25, 0, pz + dz * 0.25];
    const dir = [ziel[0] - gx, ziel[1] - 11.8, ziel[2] - gz];
    g.lichtkegel([gx, 11.8, gz], dir, Math.hypot(...dir), 9, 14, F.kern, F.aus, gruppe);
  });
  return { fahne, antenne: [x + 5.5, h + 1.4, z - 0.6] };
}

// ---- Net and smart home (netz) ----

// The hall: 22 x 14 m, 7 m high, flat roof with twelve PV panels, dishes
// at the gable to the left (club) and to the right (mast).
export function baueHalle(welt, x, z) {
  const s = welt.statisch;
  const b = 22;
  const t = 14;
  const h = 7;
  s.quader(x, 0, z, b, h, t, F.metall, 0, F.dach);
  s.quader(x, h, z, b + 0.3, 0.35, t + 0.3, F.retroDunkel);
  const zv = z + t / 2 + 0.02;
  s.tafel(x - 4, 0, x + 2, 4.6, zv, F.retro);
  for (let k = 0; k < 6; k += 1) s.tafel(x - 4, 0.6 + k * 0.7, x + 2, 0.66 + k * 0.7, zv + 0.01, F.metall);
  s.tafel(x + 4, 0, x + 5.2, 2.2, zv, F.holzDunkel);
  for (let k = 0; k < 4; k += 1) s.tafel(x - 10 + k * 1.8, 5.2, x - 9 + k * 1.8, 6.0, zv, F.glas, 0.5);
  s.tafel(x + 6.5, 5.2, x + 10.2, 6.0, zv, F.glas, 0.3);
  // Twelve PV panels in two rows, tilted to the south (the camera).
  for (let r = 0; r < 2; r += 1) {
    for (let c = 0; c < 6; c += 1) pv(s, x - 8.8 + c * 3.5, h + 0.6, z + 4.6 - r * 4.6, 3.2, 2.4, 28);
  }
  // Dishes.
  const links = [x - b / 2 - 0.3, 6.2, z + t / 2 - 1.2];
  const rechts = [x + b / 2 + 0.3, 6.2, z + t / 2 - 1.8];
  s.quader(links[0] + 0.25, 5.6, links[2], 0.5, 0.12, 0.12, F.metall);
  s.zylinder(links[0], links[1], links[2], [0.55, 0.55], 0.22, 12, F.retroHell, 0, 'x');
  s.quader(rechts[0] - 0.25, 5.6, rechts[2], 0.5, 0.12, 0.12, F.metall);
  s.zylinder(rechts[0], rechts[1], rechts[2], [0.55, 0.55], 0.22, 12, F.retroHell, 0, 'x');
  return { links, rechts };
}

// The house with PV, a carport and its wallbox; a heating room at its
// side. Returns the points the energy lines run from and to.
export function baueWallboxhaus(welt, x, z) {
  const s = welt.statisch;
  const b = 8;
  const t = 7;
  const h = 3.4;
  const f = 3.0;
  s.satteldach(x, 0, z, b, t, h, f, F.putz, F.dach, 0.4);
  const zv = z + t / 2 + 0.02;
  s.tafel(x - 0.5, 0, x + 0.5, 2.1, zv, F.holzDunkel);
  fenster(s, x - 2.6, 0.9, zv, 1.2, 1.1, 0.85);
  fenster(s, x + 2.4, 0.9, zv, 1.2, 1.1, 0.55);
  // PV on the front slope.
  const neig = Math.atan(f / (t / 2));
  for (let i = 0; i < 5; i += 1) {
    const u0 = x - 3.6 + i * 1.45;
    const p = (u, v) => [u, h + v * Math.sin(neig), z + t / 2 - v * Math.cos(neig) + 0.05];
    s.viereck(p(u0, 0.6), p(u0 + 1.35, 0.6), p(u0 + 1.35, 3.4), p(u0, 3.4), F.tinte);
  }
  // Heating room at the left side.
  s.quader(x - b / 2 - 1.3, 0, z + 1, 2.4, 2.4, 3, F.retroHell, 0, F.dach);
  // Carport, car (a generic shape), wallbox.
  const cx = x + b / 2 + 2.8;
  for (const [dx, dz] of [[-1.7, 2.6], [1.7, 2.6], [-1.7, -2.6], [1.7, -2.6]]) s.quader(cx + dx, 0, z + dz, 0.12, 2.5, 0.12, F.metall);
  s.quader(cx, 2.5, z, 3.8, 0.14, 5.6, F.dach);
  s.quader(cx, 0.35, z + 0.4, 1.8, 0.75, 4.2, F.glas, 0, F.glas);
  s.quader(cx, 1.1, z + 0.1, 1.6, 0.6, 2.2, F.glas, 0, F.retroHell, F.tinte);
  for (const dz of [-1.3, 2.1]) s.zylinder(cx + 0.95, 0.33, z + dz, 0.33, 0.24, 8, F.tinte, 0, 'x');
  const wallbox = [cx - 1.75, 1.2, z - 1.4];
  s.quader(wallbox[0], 0.9, wallbox[2], 0.3, 0.55, 0.22, F.retroHell, 0, F.retroHell, F.retroHell);
  s.tafel(wallbox[0] - 0.05, 1.25, wallbox[0] + 0.05, 1.33, wallbox[2] + 0.12, F.glas, welt.material.gruppe('netz-strom'));
  return {
    pv: [x - 0.5, h + 1.4, z + 1.6],
    wallbox: [wallbox[0], 1.2, wallbox[2] + 0.2],
    heizung: [x - b / 2 - 1.3, 1.6, z + 2.6],
    punkt: [x - 1.0, 1.6, zv + 0.3],
  };
}

// The radio mast: a slender lattice tower as a frustum, two dishes.
export function baueFunkmast(welt, x, z) {
  const s = welt.statisch;
  s.nimm(new welt.THREE.CylinderGeometry(0.35, 1.3, 24, 4, 1, false), lage(x, 12, z, 0, Math.PI / 4, 0), F.metall);
  for (let k = 1; k < 8; k += 1) {
    const y = k * 3;
    const r = 1.3 - (1.3 - 0.35) * (y / 24);
    s.quader(x, y, z + r * 0.72, r * 1.44, 0.08, 0.06, F.retroDunkel);
  }
  s.zylinder(x - 0.9, 18, z, [0.7, 0.7], 0.25, 12, F.retroHell, 0, 'x');
  s.zylinder(x + 0.9, 20.5, z, [0.6, 0.6], 0.25, 12, F.retroHell, 0, 'x');
  s.quader(x, 24, z, 0.3, 0.3, 0.3, F.sonne);
  return { schuessel: [x - 1.1, 18, z] };
}

// The energy and radio lines of the scene netz: thin bars that grow from
// their start (a part each), with dots that move along them by the
// scroll (a part each). Returns [{ teil, punkte: [teil], a, b }].
export function baueLeitungen(welt, strecken, punkteJe = 3) {
  const s = welt.statisch;
  const T = welt.material.welt;
  const gruppe = welt.material.gruppe('netz-funk');
  return strecken.map(({ a, b, farbe = F.weide, dicke = 0.09 }) => {
    const teil = T.teil(a);
    s.alsTeil(teil, () => s.stab(a, b, dicke, farbe));
    T.setzeTeil(teil, 0);
    const punkte = [];
    for (let k = 0; k < punkteJe; k += 1) {
      const i = T.teil(a);
      s.alsTeil(i, () => s.quader(a[0], a[1] - 0.17, a[2], 0.34, 0.34, 0.34, F.kern, gruppe));
      T.setzeTeil(i, 0);
      punkte.push(i);
    }
    return { teil, punkte, a, b };
  });
}

// ---- The workshop (werkstatt) ----

// A shed with a mono-pitch roof, its gate open to the camera, darker
// inside: the work bench with the 3D printer (it prints the sign >
// layer by layer: palette index druck, cut off at uDruck), the desk in
// the gate with the person and the laptop of people.html. Returns
// { kopf, druck: [y0, y1] } (the print head is a part).
export function baueWerkstatt(welt, x, z) {
  const s = welt.statisch;
  const T = welt.material.welt;
  const b = 8;
  const t = 6;
  const hv = 3.6;
  const hh = 4.6;
  const x0 = x - b / 2, x1 = x + b / 2, zv = z + t / 2, zh = z - t / 2;
  // Walls: back and sides outside, a darker tone inside.
  s.tafel(x0, 0, x1, hh, zh, F.holzDunkel);
  s.tafel(x0, 0, x1, hh, zh + 0.05, F.retroDunkel);
  s.viereck([x0, 0, zh], [x0, 0, zv], [x0, hv, zv], [x0, hh, zh], F.holz);
  s.viereck([x1, 0, zv], [x1, 0, zh], [x1, hh, zh], [x1, hv, zv], F.holz);
  s.viereck([x0, 0.02, zh], [x1, 0.02, zh], [x1, 0.02, zv], [x0, 0.02, zv], F.retroDunkel);
  // Front with the open gate of 3 x 3 m.
  const tb = 3.4;
  s.tafel(x0, 0, x - tb / 2, hv, zv, F.holz);
  s.tafel(x + tb / 2, 0, x1, hv, zv, F.holz);
  s.tafel(x - tb / 2, 3.0, x + tb / 2, hv, zv, F.holz);
  s.tafel(x - tb / 2 - 0.12, 0, x - tb / 2, 3.0, zv + 0.02, F.holzDunkel);
  s.tafel(x + tb / 2, 0, x + tb / 2 + 0.12, 3.0, zv + 0.02, F.holzDunkel);
  fenster(s, x0 + 1.2, 1.3, zv + 0.02, 1.0, 0.9, 0.9);
  // Roof, falling to the front.
  s.viereck([x0 - 0.4, hv - 0.1, zv + 0.5], [x1 + 0.4, hv - 0.1, zv + 0.5], [x1 + 0.4, hh + 0.05, zh - 0.3], [x0 - 0.4, hh + 0.05, zh - 0.3], F.dach);
  // A lamp inside.
  s.quader(x, 3.3, z, 0.9, 0.08, 0.3, F.retroHell, welt.material.gruppe('werkstatt'));
  // Work bench with the printer, at the back left of the gate.
  const wx = x - 0.7;
  const wz = z - 0.6;
  s.quader(wx, 0, wz, 1.9, 0.9, 0.8, F.holz);
  const py = 0.9;
  const pb = 1.0;
  for (const [dx, dz] of [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]]) s.quader(wx + dx, py, wz + dz, 0.06, pb, 0.06, F.tinte);
  s.quader(wx, py + pb, wz, 1.0, 0.06, 0.66, F.tinte);
  s.quader(wx, py, wz, 1.0, 0.06, 0.66, F.tinte);
  // The sign > as the printer prints it: two strokes, 0.55 m high.
  const zg = wz + 0.05;
  const y0 = py + 0.07;
  const y1 = y0 + 0.55;
  const ch = [[wx - 0.18, y1], [wx + 0.2, (y0 + y1) / 2], [wx - 0.18, y0]];
  for (let k = 0; k < 2; k += 1) s.stab([...ch[k], zg], [...ch[k + 1], zg], 0.12, F.druck);
  // Print head: moves up with the layer (a part).
  const kopf = T.teil([wx, y0, wz]);
  s.alsTeil(kopf, () => {
    s.quader(wx, y0 + 0.02, wz, 0.9, 0.04, 0.05, F.metall);
    s.quader(wx, y0 + 0.02, wz + 0.05, 0.16, 0.14, 0.12, F.sonne);
  });
  // Desk in the gate, the person at it, the laptop (people.html).
  const dx = x + 0.9;
  const dz = zv - 1.3;
  const sp = 0.028;
  s.umriss(SILHOUETTEN.sitzend.umrisse, dx, 0, dz, sp, F.tinte, 0.12);
  s.umriss(SILHOUETTEN.laptop.umrisse, dx, 0, dz + 0.02, sp, F.schirm, 0.06, welt.material.gruppe('werkstatt-schirm'));
  // Barrels and a shelf at the side.
  s.zylinder(x1 + 0.8, 0, zv - 0.8, 0.35, 0.9, 10, F.ziegel);
  s.zylinder(x1 + 1.5, 0, zv - 1.3, 0.35, 0.9, 10, F.weide);
  return { kopf, druck: [y0, y1] };
}

// ---- The way (weg) ----

// Four milestones at the rear edge of the way: low bright posts with a
// round cap; each gets a bright edge when the tractor passes (a part).
export function baueSteine(welt, xs) {
  const s = welt.statisch;
  const T = welt.material.welt;
  const z = -2.4;
  return xs.map((x) => {
    s.quader(x, KRONE, z, 0.4, 0.6, 0.3, F.retroHell);
    s.zylinder(x, KRONE + 0.6, z, 0.2, 0.3, 10, F.retroHell, 0, 'z');
    s.tafel(x - 0.12, KRONE + 0.3, x + 0.12, KRONE + 0.36, z + 0.16, F.tinte);
    const i = T.teil([x, KRONE + 0.02, z]);
    s.alsTeil(i, () => {
      s.quader(x, KRONE + 0.02, z + 0.155, 0.44, 0.06, 0.02, F.kern, welt.material.gruppe('steine'));
      s.quader(x - 0.21, KRONE + 0.02, z + 0.155, 0.04, 0.6, 0.02, F.kern, welt.material.gruppe('steine'));
    });
    T.setzeTeil(i, [1, 0, 1]);
    return { x, teil: i };
  });
}

// The tower mill of Horizont: tower, gallery, cap, four sails of 9 m that
// turn with the scroll (one part about the hub).
export function baueMuehle(welt, x, z) {
  const s = welt.statisch;
  const T = welt.material.welt;
  s.zylinder(x, 0, z, [3.4, 2.3], 12.2, 10, F.dach);
  s.zylinder(x, 4.6, z, 4.6, 0.25, 12, F.holzDunkel);
  for (let k = 0; k < 10; k += 1) {
    const a = (k / 10) * Math.PI * 2;
    s.quader(x + Math.cos(a) * 4.4, 4.85, z + Math.sin(a) * 4.4, 0.08, 1.0, 0.08, F.holzDunkel);
  }
  s.tafel(x - 0.6, 0, x + 0.6, 2.2, z + 3.42, F.holz);
  s.tafel(x - 0.4, 7.5, x + 0.4, 8.5, z + 2.75, F.glas, 0.6);
  s.nimm(new welt.THREE.SphereGeometry(2.7, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), lage(x, 12.1, z, 0, 0, 0, 1, 0.9, 1.2), F.tinte);
  const hub = [x, 13.2, z + 3.2];
  s.zylinder(hub[0], hub[1], hub[2] - 0.6, 0.35, 1.4, 8, F.tinte, 0, 'z');
  const fluegel = T.teil(hub);
  s.alsTeil(fluegel, () => {
    for (let k = 0; k < 4; k += 1) {
      const a = (k * Math.PI) / 2 + 0.38;
      const c = Math.cos(a);
      const d = Math.sin(a);
      // 8 m: the tip (y 13.2 - 8 = 5.2) stays above the gallery floor (4.85).
      const e = [hub[0] + c * 8, hub[1] + d * 8, hub[2] + 0.4];
      s.stab([hub[0], hub[1], hub[2] + 0.4], e, 0.22, F.holzDunkel);
      // The sail beside the spar: a frame of lattice.
      const nx = -d;
      const ny = c;
      const p = (r, w) => [hub[0] + c * r + nx * w, hub[1] + d * r + ny * w, hub[2] + 0.42];
      s.viereck(p(2.2, 0.15), p(8, 0.15), p(8, 1.6), p(2.2, 1.6), F.papier);
      for (let r = 3.2; r < 8; r += 1.4) s.stab(p(r, 0.15), p(r, 1.6), 0.07, F.holzDunkel);
      s.stab(p(2.2, 1.6), p(9, 1.6), 0.07, F.holzDunkel);
    }
  });
  return { fluegel };
}

// ---- The rest (mensch) ----

// The beech of Kalkar IT: trunk and branches of beech.html extruded, the
// crown from its twelve circles as flat icosahedrons. 15 m high.
export function baueBuche(welt, x, z) {
  const s = welt.statisch;
  const k = 0.25;
  s.umriss(SILHOUETTEN.buche.umrisse, x, 0, z + 0.6, k, F.holzDunkel, 1.2);
  const wuerfel = [0.3, -0.4, 0.1, -0.2, 0.5, -0.1, 0.2, -0.5, 0.4, 0, -0.3, 0.2];
  SILHOUETTEN.bucheKrone.forEach(([cx, cy, r], i) => {
    const g = new welt.THREE.IcosahedronGeometry(r * k, 1);
    s.nimm(g, lage(x + cx * k, cy * k, z + wuerfel[i] * 1.2, 0, 0, 0.4 * i, 1, 1, 0.28), F.laub);
    g.dispose();
  });
}

// The bench on the crown of the dyke, 1.8 m.
export function baueBank(welt, x, z) {
  const s = welt.statisch;
  const y = KRONE;
  for (const dx of [-0.75, 0.75]) {
    s.quader(x + dx, y, z + 0.15, 0.08, 0.45, 0.08, F.tinte);
    s.quader(x + dx, y, z - 0.2, 0.08, 0.95, 0.08, F.tinte);
  }
  s.quader(x, y + 0.45, z, 1.8, 0.07, 0.48, F.holz);
  s.quader(x, y + 0.62, z - 0.22, 1.8, 0.12, 0.05, F.holz);
  s.quader(x, y + 0.82, z - 0.22, 1.8, 0.12, 0.05, F.holz);
}
