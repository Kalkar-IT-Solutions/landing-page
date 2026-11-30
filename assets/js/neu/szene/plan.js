// The plan of the ride on /neu/: where the places lie, where the tractor
// is in each scene, how far it has been built and where the camera stands.
// Numbers only, no three.js, no DOM. 1 unit is 1 m; x runs along the dyke
// in the direction of the ride (to the right in the picture), y up, the
// camera looks along -z. The tractor drives on the crown of the dyke at
// z = 0; its contact point of the rear wheel is its x.
//
// The camera follows from the tractor: it stands so that the tractor's
// middle is at the share `u` of the screen's width, at the distance and
// height that keep the tractor whole below the safe line (--kn-sicher)
// and above the lower edge. blick() measures that for a viewport once;
// stand() gives the targets of a frame from the scroll state.
//
//   blick({ w, h, svh, unten })   w, h: canvas in CSS px (100lvh), svh:
//                                 the small viewport, unten: the safe area
//                                 at the bottom. Returns the basis.
//   stand(zustand, basis, aus, aktiv)
//                                 writes tx, ausbau, cx, cy, cz, neigung,
//                                 flach and u into `aus`
//   parzelle(name)                index of a project's parcel, -1 if none

import { traktorWeg, kameraMitte, startKamera } from 'kn/fahrt';

const klemme = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const glatt = (t) => { const k = klemme(t); return k * k * (3 - 2 * k); };
const GRAD = Math.PI / 180;

// Height of the crown of the dyke; the tractor drives on it.
export const KRONE = 3;

// The tractor: its middle ahead of the rear wheel, its length and its
// height when it is fully built (beacon and aerial on the cab).
export const TRAKTOR = { mitte: 0.9, hinten: -0.95, vorn: 2.78, laenge: 3.7, hoehe: 3.55, breite: 1.9, z: 0 };

// The phone gate at the end: middle of its foot, size of its body (it
// stands on a sill `unten` high), and the rectangle of its screen.
export const TOR = { x: 452, z: -12, b: 10.4, h: 18.4, tiefe: 0.6, rand: 0.45, unten: 1.2 };
TOR.schirm = (() => {
  const b = TOR.b - 2 * TOR.rand;
  const h = TOR.h - 2 * TOR.rand - 1.0;
  const y = TOR.unten + TOR.h / 2 + 0.1;
  return { x: TOR.x, y, b, h, z: TOR.z + TOR.tiefe / 2 + 0.03, x0: TOR.x - b / 2, x1: TOR.x + b / 2, y0: y - h / 2, y1: y + h / 2 };
})();

// The seven parcels of the projects, in the order of the project table.
export const FLUR = {
  schluessel: ['kompakt', 'redaktion', 'busclear', 'panzergefecht', 'landbote', 'gemarkung', 'streuwerk'],
  reife: { kompakt: 'laeuft', redaktion: 'vorschau', busclear: 'vorschau', panzergefecht: 'vorschau', landbote: 'arbeit', gemarkung: 'arbeit', streuwerk: 'arbeit' },
  wuchs: { laeuft: 2.4, vorschau: 1.3, arbeit: 0.5 },
  x0: 302, breite: 8, z0: -14, z1: -50, rain: 0.6,
};

// Views of the camera, as factors on the basic distance, a tilt in
// degrees (negative looks down) and how much of the lens shift stays
// (1: the horizon on --kn-horizont). Desk and phone.
const BLICKE = {
  grund: { breit: [1, 0, 1], schmal: [1, 0, 1] },
  naeher: { breit: [0.92, 0, 1], schmal: [0.94, 0, 1] },
  netz: { breit: [1.19, -4, 0.5], schmal: [1.15, 0, 1] },
  aufsicht: { breit: [1.6, -6, 0], schmal: [1.5, 0, 1] },
};

export const PLAN = {
  // Share of the small viewport (.kn-mass) at which the horizon line lies,
  // as --kn-horizont in base.css; the safe line (--kn-sicher) desk and phone.
  horizont: 0.62,
  sicher: { breit: 0.66, schmal: 0.75 },

  // The land. `saum` is a hem of plain meadow around it: at the first and
  // the last stop the camera sees past its ends.
  welt: { x0: -120, x1: 600, z0: 30, z1: -300, saum: 260 },

  // The dyke as a profile across z: crown at 3 m, the way on top of it
  // (z = -1.2 to 1.2), shoulders, then the slopes.
  deich: {
    krone: KRONE,
    profil: [[-10, 0], [-2.5, 3], [-1.2, 3], [1.2, 3], [2.5, 3], [9, 0.5]],
    vorland: 0.5,
    abschnitte: 180,
  },

  // The ride, scene by scene (ids of content/_index.md):
  //   tx       the tractor at the start and the end of the scene
  //   txHalt   where it stands during the stop, u its share of the width
  //            there (uVon: the share it comes from, when the stop begins
  //            right at the start of the scene)
  //   halt     the stop as in content/_index.md; the stage reads the stop of
  //            the page (data-kn-halt) and takes this one only without it
  //   ausbau   build stage: a number, or [p0, p1, a0, a1]
  //   blick    views of the camera over p: [[p, name], ...]
  //   start    the camera stands while the tractor drives into the picture
  //   ende     the end at the phone gate (tractor and camera from the basis)
  szenen: {
    hero: { tx: [0, 18], start: true, ausbau: 0 },
    einstiege: { tx: [18, 44], txHalt: 30, u: 0.30, halt: [0.30, 0.78], ausbau: 0 },
    zuhause: { tx: [44, 70], txHalt: 70, u: 0.22, halt: [0.22, 1.00], ausbau: [0, 0.2, 0, 0.25] },
    abo: {
      tx: [70, 82], txHalt: 70, u: 0.16, uVon: 0.22, halt: [0.00, 0.86], ausbau: [0.86, 1, 0.25, 0.32],
      blick: [[0, 'grund'], [0.08, 'naeher'], [0.82, 'naeher'], [0.96, 'grund']],
    },
    heimnetz: { tx: [82, 128], ausbau: [0, 0.2, 0.32, 0.48] },
    // Betrieb and Verein stand at 0.61: the wide tyres are on, the exhaust
    // is not yet changed (traktor.js swaps it between 0.62 and 0.74).
    betrieb: { tx: [128, 162], txHalt: 150, u: 0.22, halt: [0.22, 0.90], ausbau: [0, 0.2, 0.48, 0.61] },
    verein: { tx: [162, 204], txHalt: 190, u: 0.22, halt: [0.22, 0.90], ausbau: 0.61 },
    netz: { tx: [204, 268], ausbau: [0.05, 0.35, 0.61, 0.85], blick: [[0, 'grund'], [0.5, 'netz'], [1, 'grund']] },
    werkstatt: { tx: [268, 306], ausbau: [0.35, 0.6, 0.85, 0.95] },
    flur: {
      tx: [306, 344], txHalt: 330, u: 0.5, halt: [0.20, 0.90], ausbau: [0, 0.2, 0.95, 1],
      blick: [[0, 'grund'], [0.2, 'aufsicht'], [0.9, 'aufsicht'], [1, 'grund']],
    },
    weg: { tx: [344, 412], ausbau: 1 },
    mensch: { tx: [412, 432], txHalt: 418, u: 0.22, halt: [0.25, 0.88], ausbau: 1 },
    fragen: { tx: [432, 432], ende: true, halt: [0.18, 1.00], ausbau: 1 },
    nacht: { tx: [432, 432], ende: true, halt: [0.00, 1.00], ausbau: 1 },
  },

  // The places along the way: x (and z) of their middle.
  orte: {
    kirchturm: [-24, -210],
    rathaus: [14, -140],      // clear of the church, nearer: less haze
    kirchturmFern: [436, -235],
    pappeln: [178, 322, -190],
    plakat: 17,     // well before the signpost (33), so their boards never meet
    feldweg: 32,
    wegweiser: 33,
    // Right of the tractor's nose in the stops Zuhause and Abo.
    wohnhaus: [75, -22],
    hofladen: [155, -12],
    hof: [156, -32],
    // Right of the tractor's nose in the stop Verein.
    vereinsheim: [196, -26],
    // The pitch (48 x 30 m) behind barn, silos and hall: its flood lights
    // stand at x 168 and 220, z -43 and -77, clear of all three.
    platz: [194, -60],
    halle: [226, -34],
    wallboxhaus: [248, -24],
    funkmast: [262, -40],
    werkstatt: [291, -20],
    steine: [356, 370, 384, 398],
    muehle: [396, -36],
    buche: [423, -10],
    bank: [422.6, -2.0],
    tor: [TOR.x, TOR.z],
  },

  // The relics by the way: kind and x, at the rear edge of the way; true:
  // it carries a board (zuhause-monitor) on a post behind it.
  altlasten: [
    ['disketten', 9], ['programmfenster', 14], ['modem', 60], ['monitor', 64, true],
    ['liste', 172], ['disketten', 177], ['modem', 214], ['monitor', 276],
  ],
  altlastZ: -2.4,
  // Height above the crown of the posts the boards of the way stand on:
  // their heads reach the lower edge of the sky (--kn-tafel-unten), so a
  // board stands on its post instead of floating above it.
  pfosten: 5.2,

  flur: FLUR,
};

// Named world points for the boards (szene/anker.js). Points [x, y, z],
// functions of the world for moving ones, rectangles { lo, ru }.
PLAN.anker = {
  'traktor-dach': (welt) => (welt && welt.traktor ? welt.traktor.dach() : null),
  'hero-plakat': [PLAN.orte.plakat, KRONE + PLAN.pfosten, PLAN.altlastZ],
  'einstiege-wegweiser': [PLAN.orte.wegweiser, KRONE + PLAN.pfosten, PLAN.altlastZ],
  'zuhause-monitor': [64, KRONE + PLAN.pfosten, PLAN.altlastZ - 0.45],
  // The screen below its status bar.
  'tor-schirm': {
    lo: [TOR.schirm.x0, TOR.schirm.y1 - 0.3, TOR.schirm.z],
    ru: [TOR.schirm.x1, TOR.schirm.y0, TOR.schirm.z],
  },
};
FLUR.schluessel.forEach((name, i) => {
  // On the head of the post at the rear edge of the parcel (flur.js).
  PLAN.anker[`feld-${name}`] = [FLUR.x0 + FLUR.breite * (i + 0.5), 3, FLUR.z1 - 0.6];
});

// Index of a project in the field, -1 if the name is none of the seven.
export function parzelle(name) {
  return FLUR.schluessel.indexOf(name);
}

// Vertical angle of view: 32 degrees from an aspect of 1.3, 50 degrees at
// 0.6 and below, linear in between.
export function bildwinkel(seiten) {
  return 50 + (32 - 50) * klemme((seiten - 0.6) / (1.3 - 0.6));
}

// The basis of the camera for one viewport.
export function blick({ w, h, svh, unten = 0 }) {
  const breite = Math.max(1, w);
  const hoehe = Math.max(1, h);
  const klein = Math.max(1, svh || h);
  const seiten = breite / hoehe;
  const fov = bildwinkel(seiten);
  const tan = Math.tan((fov * GRAD) / 2);
  const f = (hoehe / 2) / tan;                // px per unit of tangent
  const breit = breite >= 840;
  const horizontPx = PLAN.horizont * klein;
  const sicherPx = (breit ? PLAN.sicher.breit : PLAN.sicher.schmal) * klein;
  // Lowest point of the tractor: 6 % of the small viewport and the safe
  // area above the lower edge (the spec asks for at least 4 %).
  const untenPx = klein * (1 - (breit ? 0.075 : 0.065)) - unten;
  // Its share of the width: 13 % at the desk, 24 % on the phone.
  const anteilB = 0.24 + (0.13 - 0.24) * klemme((seiten - 0.6) / (1.3 - 0.6));
  const dBreite = (TRAKTOR.laenge * f) / (anteilB * breite);
  // Far enough that its top stays 10 px below the safe line.
  const dHoch = (TRAKTOR.hoehe * f) / Math.max(20, untenPx - sicherPx - 10);
  const d = Math.max(dBreite, dHoch);
  const wProM = 2 * tan * seiten;              // width seen per metre of distance

  const basis = {
    breite, hoehe, svh: klein, fov, f, breit, horizontPx, sicherPx, untenPx, d, wProM,
    // Where the tractor's middle stands at the start: 15 % at the desk, 10 %
    // on a phone, but never so far left that its rear leaves the picture:
    // 1.85 m behind the middle, seen nearer (and so wider) at the near
    // wheel, about 2.4 m at the depth of the dyke; at least 16 px stay free.
    u0: Math.max(breit ? 0.15 : 0.10, 2.4 / (d * wProM) + 16 / breite),
    uEnde: breit ? 0.26 : 0.30,
    uTor: breit ? 0.68 : 0.62,
    // Height of the camera that puts the foot of the tractor (y = KRONE
    // at z = 0) on untenPx, at distance D, tilt phi (degrees) and lens
    // shift share `flach`.
    hoeheFuer(D, phi = 0, flach = 1) {
      const c0 = hoehe / 2 + (horizontPx - hoehe / 2) * flach;
      const a = Math.atan((untenPx - c0) / f) - phi * GRAD;
      return KRONE + D * Math.tan(a);
    },
    breiteBei(D) { return D * wProM; },
    txEnde: 0,
  };
  // At the end the gate stands at uTor, the tractor at uEnde before it.
  const cx = TOR.x - (basis.uTor - 0.5) * basis.breiteBei(d - TOR.z);
  const mitte = cx + (basis.uEnde - 0.5) * basis.breiteBei(d);
  basis.txEnde = klemme(mitte - TRAKTOR.mitte, PLAN.szenen.mensch.tx[1], TOR.x - 1);
  return basis;
}

// The view of a scene at p: [factor on the distance, tilt, lens shift].
const blickWert = [0, 0, 0];
function sicht(sz, p, basis) {
  const art = basis.breit ? 'breit' : 'schmal';
  const reihen = sz.blick;
  if (!reihen) return BLICKE.grund[art];
  if (p <= reihen[0][0]) return BLICKE[reihen[0][1]][art];
  for (let i = 0; i < reihen.length - 1; i += 1) {
    const [pa, na] = reihen[i];
    const [pb, nb] = reihen[i + 1];
    if (p <= pb) {
      const k = glatt(pb > pa ? (p - pa) / (pb - pa) : 1);
      const a = BLICKE[na][art];
      const b = BLICKE[nb][art];
      for (let j = 0; j < 3; j += 1) blickWert[j] = a[j] + (b[j] - a[j]) * k;
      return blickWert;
    }
  }
  return BLICKE[reihen[reihen.length - 1][1]][art];
}

function ausbauBei(sz, p) {
  const a = sz.ausbau;
  if (typeof a === 'number') return a;
  if (!a) return 0;
  const [p0, p1, a0, a1] = a;
  return a0 + (a1 - a0) * klemme((p - p0) / (p1 - p0));
}

// The share of the width at which the tractor's middle stands: 1/3 while
// it drives, uHalt during the stop. The change eases in and out (no slope
// at either end), so the camera's speed is the tractor's at every border.
function anteilBei(p, uHalt, halt, uVon) {
  const u = 1 / 3;
  if (!halt || uHalt === null || uHalt === undefined) return u;
  const [von, bis] = halt;
  const t = klemme(p);
  if (von <= 0.02) {
    const a = uVon === undefined ? u : uVon;
    if (t <= bis) return a + (uHalt - a) * glatt(t / 0.08);
  } else if (t < von) {
    return u + (uHalt - u) * glatt(t / von);
  }
  if (t <= bis) return uHalt;
  return uHalt + (u - uHalt) * glatt(bis < 1 ? (t - bis) / (1 - bis) : 0);
}

// The speed of the ride, in m per 100svh of scroll: every scene enters and
// leaves at this speed (or at rest where a stop touches its border), so
// the tractor neither shoots into a stop nor sprints off after it.
const REISE = 22;

// Way of the tractor in the first and the last part of a scene (until or
// from its stop), to know whether it moves there at all.
function wegAnfang(sz, basis, halt) {
  if (halt && halt[0] <= 0) return 0;
  const tx1 = sz.ende ? basis.txEnde : sz.tx[1];
  const ziel = sz.ende ? basis.txEnde : sz.txHalt === undefined ? tx1 : sz.txHalt;
  return Math.abs(ziel - sz.tx[0]);
}
function wegEnde(sz, basis, halt) {
  if (halt && halt[1] >= 1) return 0;
  const tx1 = sz.ende ? basis.txEnde : sz.tx[1];
  const von = sz.ende ? basis.txEnde : sz.txHalt === undefined ? sz.tx[0] : sz.txHalt;
  return Math.abs(tx1 - von);
}

// Speeds where the scene begins and ends, in m per unit of p.
function tempi(zustand, sz, basis, halt) {
  const liste = zustand.szenen || [];
  const def = liste[zustand.index];
  const strecke = def && def.strecke ? def.strecke[basis.breit ? 0 : 1] : 200;
  const v = (REISE * strecke) / 100;
  const nachbar = (i) => {
    const d = liste[i];
    const n = d && PLAN.szenen[d.id];
    return n ? { n, halt: d.halt || n.halt || null } : null;
  };
  const vor = nachbar(zustand.index - 1);
  const nach = nachbar(zustand.index + 1);
  let vEin = v;
  let vAus = v;
  if (sz.start || wegAnfang(sz, basis, halt) < 0.5 || (vor && wegEnde(vor.n, basis, vor.halt) < 0.5)) vEin = 0;
  if (wegEnde(sz, basis, halt) < 0.5 || (nach && wegAnfang(nach.n, basis, nach.halt) < 0.5)) vAus = 0;
  return { vEin, vAus };
}

// The targets of one frame. `zustand` is the scroll state (szene, index,
// p, szenen); `aktiv` the project pointed at (phone: the camera leans
// towards its parcel).
export function stand(zustand, basis, aus = {}, aktiv = '') {
  const id = PLAN.szenen[zustand.szene] ? zustand.szene : 'hero';
  const sz = PLAN.szenen[id];
  const p = klemme(zustand.p || 0);
  const def = zustand.szenen && zustand.szenen[zustand.index];
  const halt = def && def.id === id ? def.halt : sz.halt || null;

  let tx0 = sz.tx[0];
  let tx1 = sz.tx[1];
  let txHalt = sz.txHalt === undefined ? null : sz.txHalt;
  let uHalt = sz.u;
  let uVon = sz.uVon;
  if (sz.ende) {
    txHalt = basis.txEnde;
    tx1 = basis.txEnde;
    if (id === 'nacht') tx0 = basis.txEnde;
    uHalt = basis.uEnde;
    if (id === 'nacht') uVon = basis.uEnde;
  }
  const { vEin, vAus } = tempi(zustand, sz, basis, halt);
  const tx = traktorWeg(p, { tx0, tx1, txHalt, halt: txHalt === null ? null : halt, vEin, vAus });
  const [fd, phi, flach] = sicht(sz, p, basis);
  const D = basis.d * fd;
  const W = basis.breiteBei(D);
  const mitte = tx + TRAKTOR.mitte;
  let cx;
  let u;
  if (sz.start) {
    const s = startKamera(mitte, { tx0: tx0 + TRAKTOR.mitte, u0: basis.u0, u1: 1 / 3, breiteM: W });
    cx = s.cx;
    u = s.u;
  } else {
    u = anteilBei(p, uHalt, halt, uVon);
    cx = kameraMitte(mitte, u, W);
  }
  // On the phone the field of the projects is wider than the picture: the
  // camera leans towards the parcel of the card one reads, as far as the
  // tractor stays in view.
  if (id === 'flur' && !basis.breit && aktiv) {
    const i = parzelle(aktiv);
    if (i >= 0) {
      const ziel = FLUR.x0 + FLUR.breite * (i + 0.5);
      const weit = 0.2 * W * sicht(sz, p, basis)[0] / BLICKE.aufsicht.schmal[0];
      cx = klemme(ziel, mitte - weit, mitte + weit);
    }
  }
  aus.tx = tx;
  aus.u = u;
  aus.ausbau = ausbauBei(sz, p);
  aus.cx = cx;
  aus.cz = TRAKTOR.z + D;
  aus.neigung = phi;
  aus.flach = flach;
  aus.cy = basis.hoeheFuer(D, phi, flach);
  return aus;
}
