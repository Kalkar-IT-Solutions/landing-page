// The stage of /neu/: the drawn land on the transparent canvas above the
// CSS sky, and the tractor's ride through it. main.js loads this module
// (and with it three.js) only after the page has loaded, and only in the
// ride, where WebGL 2 is there and motion is wanted.
//
//   start({ canvas, mass, scroll, sparsam })   builds the world, draws the
//       first frame, announces kn:buehne { zustand: 'bereit' } and returns
//       { stopp() }. Throws if anything fails; the drawings then stay.
//   registriere(id, ort)                       called by szene/orte/<id>.js
//
// The scroll is the throttle: the scene and its progress p (scroll.lies())
// give where the tractor is, how far it has been built and where the
// camera stands (plan.js). A frame is drawn when the scroll state changes
// and while camera, tractor or wind glide to their targets. The one thing
// that runs by the clock is the chugging of the engine during a stop (at
// most 30 frames a second); twelve seconds without scrolling switch the
// engine off. No frame is drawn while the tab is hidden, the contact
// dialog is open or motion is switched off.
//
// After every frame the stage writes the screen positions of the anchors
// (szene/anker.js) for the boards of the current scene and its neighbours.

import * as THREE from 'three';
import { PLAN, TRAKTOR, KRONE, blick, stand, parzelle } from 'kn/szene/plan';
import { bauePalette } from 'kn/szene/palette';
import { baueMaterial } from 'kn/szene/material';
import { Sammler } from 'kn/szene/geo';
import { baueKamera } from 'kn/szene/kamera';
import { baueLand } from 'kn/szene/land';
import { baueTraktor } from 'kn/szene/traktor';
import { baueAltlasten } from 'kn/szene/altlast';
import { baueLeute } from 'kn/szene/leute';
import { sammle, schreibe, loesche } from 'kn/szene/anker';

// layouts/neu.html starts the stage only with this line in this file.
export const FASSUNG = 'fahrt';

// The scenes of the page, in page order: one module each in szene/orte/.
// Only those whose scene is on the page are built (the table szenen of
// content/_index.md): a scene taken out there leaves no place on the way.
const ORTE = ['hero', 'einstiege', 'zuhause', 'abo', 'heimnetz', 'betrieb', 'verein', 'netz', 'werkstatt', 'flur', 'weg', 'mensch', 'fragen', 'nacht']
  .filter((id) => document.querySelector(`[data-kn-szene]#${id}`));
// Without the field of the projects the workshop drives on to where the
// way begins, and the tractor's last build stage comes there.
if (!ORTE.includes('flur')) {
  const w = PLAN.szenen.werkstatt;
  w.tx = [w.tx[0], PLAN.szenen.flur.tx[1]];
  w.ausbau = [0.35, 0.75, 0.85, 1];
}
// At most this many pixels per frame: a large Retina window would draw
// four times the pixels of the screen size for little gain, and scrolling
// in Safari stutters under it.
const PIXEL_MAX = 5e6;
const MERKER = 'kn-buehne-langsam';
const MOTOR_AUS = 12000;      // ms without scrolling until the engine stops
const TUCKERN = 1000 / 30;    // at most 30 frames a second by the clock
const orte = new Map();
let gebaut = false;

// A place of the ride. `id` is the id of its scene.
//   ort.aufbau(welt)            once: geometry into welt.statisch (parts
//                               with welt.material.welt), light cones into
//                               welt.glimmen, moving meshes into welt.bewegt
//   ort.takt(p, zustand, welt)  every frame while its scene is the current
//                               one; return true to ask for another frame
//   ort.immer(zustand, welt)    every frame, whatever the scene (lights,
//                               the mill); return true for another frame
//   ort.zeig(name, an, welt)    optional: a highlight from kn:zeig
export function registriere(id, ort) {
  if (!id || !ort || typeof ort !== 'object') return;
  if (gebaut) console.warn(`kn buehne: "${id}" registered after the world was built, it is left out`);
  orte.set(id, ort);
}

function melde(zustand, grund) {
  document.dispatchEvent(new CustomEvent('kn:buehne', { detail: { zustand, grund } }));
}

function langsamGemerkt() {
  try { return window.sessionStorage.getItem(MERKER) === '1'; } catch (e) { return false; }
}

const klemme = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

export async function start({ canvas, mass, scroll, sparsam = false }) {
  if (!canvas || !scroll) throw new Error('kn buehne: canvas and scroll are needed');
  // Too slow earlier in this session: stay with the drawings.
  if (langsamGemerkt()) {
    melde('aus', 'langsam');
    return { stopp() {} };
  }

  let spar = !!sparsam;
  let breite = canvas.clientWidth || 1;
  let hoehe = canvas.clientHeight || 1;
  const pixel = (w, h) => (spar ? 1 : Math.max(1, Math.min(window.devicePixelRatio || 1, w < 840 ? 1.5 : 2, Math.sqrt(PIXEL_MAX / Math.max(1, w * h)))));

  // Colours pass through as written: no conversion on the way in or out.
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({
    canvas, alpha: true, premultipliedAlpha: true, antialias: pixel(breite, hoehe) < 2, stencil: false,
    powerPreference: 'low-power',
  });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  let shaderFehler = false;
  renderer.debug.onShaderError = (gl, programm) => {
    shaderFehler = true;
    console.error('kn buehne: shader', gl.getProgramInfoLog(programm));
  };

  // The safe area at the bottom, measured once per size.
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = 'position:absolute;left:0;bottom:0;width:1px;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none';
  (canvas.parentElement || document.body).appendChild(probe);

  // ---- The world ----

  const szene = new THREE.Scene();
  const palette = bauePalette();
  const material = baueMaterial(palette);
  const kam = baueKamera();
  const statisch = new Sammler();
  const glimmen = new Sammler();
  const bewegt = new THREE.Group();
  bewegt.name = 'bewegt';
  szene.add(bewegt);
  const sparer = [];
  const welt = {
    THREE,
    szene,
    statisch,            // Sammler (szene/geo.js) for everything that stands still
    glimmen,             // Sammler for additive light (cones), one draw call
    bewegt,              // THREE.Group for meshes of their own
    kamera: kam.kamera,  // the THREE.PerspectiveCamera, to read from
    traktor: null,
    palette,             // { F, farben, licht, projekt0 }
    plan: PLAN,
    sparsam: spar,
    material,            // see material.js: flaeche, glimmen, welt (parts), gruppe ...
    aktiv: '',           // name of the highlight from kn:zeig, '' if none
    bausteine: [],       // building blocks of the subscription (kn:abo)
    tempo: 0,            // smoothed speed of the scroll, viewport heights a second
    zeit: 0,             // the clock of the chugging, seconds
    index(id) { const z = scroll.lies(); return z.szenen.findIndex((s) => s.id === id); },
    // fn(welt) runs if the stage drops to the economy level later on.
    beimSparen(fn) { sparer.push(fn); },
  };

  baueLand(welt);
  baueAltlasten(welt);
  baueLeute(welt);
  welt.traktor = baueTraktor(welt);
  // The places register themselves; they import this module, so they are
  // loaded only now that it has run.
  await Promise.all(ORTE.map((id) => import(`kn/szene/orte/${id}`)
    .catch((fehler) => console.warn(`kn buehne: orte/${id}`, fehler))));
  for (const id of ORTE) {
    const ort = orte.get(id);
    if (!ort || typeof ort.aufbau !== 'function') continue;
    try { ort.aufbau(welt); } catch (fehler) { console.error(`kn buehne: aufbau ${id}`, fehler); }
  }
  gebaut = true;
  const netz = new THREE.Mesh(statisch.baue(), material.flaeche);
  netz.name = 'statisch';
  netz.frustumCulled = false;
  szene.add(netz);
  const licht = new THREE.Mesh(glimmen.baue(), material.glimmen);
  licht.name = 'glimmen';
  licht.frustumCulled = false;
  licht.renderOrder = 2;
  szene.add(licht);
  // For whoever wants to check the budget (50,000 triangles, 40 calls).
  canvas.knStatistik = { dreiecke: 0, aufrufe: 0, bilder: 0, teile: material.welt.anzahl, traktorTeile: material.traktorTeile.anzahl };

  // ---- State ----

  const soll = {};          // targets of the frame (plan.stand)
  const pause = { ruhe: !!scroll.lies().ruhe, dialog: false, kontext: false };
  const gemeldet = new Set();
  let basis = blick({ w: breite, h: hoehe, svh: hoehe, unten: 0 });
  let anker = sammle();
  let tx = 0;
  let ausbau = 0;
  let fahrend = 0;
  let motor = 0;
  let wind = 0;
  let letzteFahrt = -1;
  let rahmen = 0;           // pending animation frame
  let letzte = 0;           // time of the last drawn frame, 0 after a rest
  let bewegtZuletzt = performance.now();
  let laeuft = true;
  let bilder = 0;           // frames measured at the current level
  let dauer = 0;
  let messen = true;

  const steht = () => !laeuft || document.hidden || pause.ruhe || pause.dialog || pause.kontext;

  function wecke() {
    if (rahmen || steht()) return;
    rahmen = requestAnimationFrame(bild);
  }
  function halte() {
    if (rahmen) cancelAnimationFrame(rahmen);
    rahmen = 0;
    letzte = 0;
  }

  // The tractor's box on the screen (CSS px), for whoever checks that no
  // board covers it: canvas.knStatistik.traktor.
  const ecke = new THREE.Vector3();
  const box = { links: 0, oben: 0, rechts: 0, unten: 0 };
  function traktorBox() {
    let l = Infinity; let o = Infinity; let r = -Infinity; let u = -Infinity;
    const hoch = welt.traktor.dach()[1] - 0.35;
    for (const x of [tx + TRAKTOR.hinten, tx + TRAKTOR.vorn]) {
      for (const y of [KRONE, hoch]) {
        for (const z of [-TRAKTOR.breite / 2, TRAKTOR.breite / 2]) {
          ecke.set(x, y, z).project(kam.kamera);
          const px = (ecke.x + 1) / 2 * breite;
          const py = (1 - ecke.y) / 2 * hoehe;
          l = Math.min(l, px); r = Math.max(r, px); o = Math.min(o, py); u = Math.max(u, py);
        }
      }
    }
    box.links = Math.round(l); box.oben = Math.round(o); box.rechts = Math.round(r); box.unten = Math.round(u);
    canvas.knStatistik.traktor = box;
  }

  // The scenes whose anchors are written: the current one and its neighbours.
  const nah = new Set();
  function naehe(zu) {
    nah.clear();
    for (let i = zu.index - 1; i <= zu.index + 1; i += 1) if (zu.szenen[i]) nah.add(zu.szenen[i].id);
  }

  // Draws the frame for the scroll state `zu`, `dt` seconds after the last
  // one. Returns { unterwegs, uhr }: something still glides, or only the
  // clock (chugging) wants another frame.
  function zeichne(zu, dt, jetzt) {
    const springen = letzteFahrt < 0 || Math.abs(zu.fahrt - letzteFahrt) > 0.5;
    letzteFahrt = zu.fahrt;
    stand(zu, basis, soll, welt.aktiv);
    let unterwegs = kam.folge(soll, dt, springen);
    // The CSS sky, the stars and the sun follow the real horizon
    // (--kn-horizont-ist on .kn-buehne), not only the line of the page.
    schreibeHorizont(kam.horizontIst());
    const k = springen ? 1 : 1 - Math.exp(-dt * 6);
    const vorher = tx;
    tx += (soll.tx - tx) * k;
    ausbau += (soll.ausbau - ausbau) * k;
    if (Math.abs(soll.tx - tx) > 0.004 || Math.abs(soll.ausbau - ausbau) > 0.0005) unterwegs = true;
    else { tx = soll.tx; ausbau = soll.ausbau; }
    // Driving (for the smoke and the rocking), idling, wind.
    const v = dt > 0 && !springen ? Math.abs(tx - vorher) / dt : 0;
    const kk = dt > 0 ? 1 - Math.exp(-dt * 4) : 1;
    fahrend += (klemme(v / 1.5) - fahrend) * kk;
    const still = jetzt - bewegtZuletzt;
    const motorSoll = zu.halt && !pause.ruhe && still < MOTOR_AUS ? 1 : 0;
    motor += (motorSoll - motor) * (dt > 0 ? 1 - Math.exp(-dt * 2.5) : 1);
    if (motor < 0.003) motor = 0;
    if (fahrend < 0.003) fahrend = 0;
    const windSoll = klemme(Math.abs(zu.tempo) * 0.9, 0, 0.42);
    wind += (windSoll - wind) * (dt > 0 ? 1 - Math.exp(-dt * (windSoll > wind ? 3 : 1.2)) : 1);
    if (Math.abs(windSoll - wind) > 0.002) unterwegs = true;
    if (fahrend > 0) unterwegs = true;
    welt.tempo = zu.tempo;
    material.uniforms.uWind.value = -wind;
    let uhr = false;
    if (motor > 0) {
      welt.zeit += dt;
      uhr = true;
    }

    palette.licht(zu.tag, zu.nacht, material.uniforms);
    // Cones of light are faint by day and full at night.
    material.glimmen.uniforms.uStaerke.value = 0.3 + 0.7 * zu.nacht;
    welt.traktor.setze(tx, ausbau, { nacht: zu.nacht, fahrend, motor, zeit: welt.zeit });
    welt.tx = tx;
    welt.ausbau = ausbau;
    for (const [id, ort] of orte) {
      try {
        if (typeof ort.immer === 'function' && ort.immer(zu, welt, dt) === true) unterwegs = true;
        if (id === zu.szene && typeof ort.takt === 'function' && ort.takt(zu.p, zu, welt, dt) === true) unterwegs = true;
      } catch (fehler) {
        if (!gemeldet.has(id)) { gemeldet.add(id); console.error(`kn buehne: takt ${id}`, fehler); }
      }
    }
    renderer.render(szene, kam.kamera);
    canvas.knStatistik.dreiecke = renderer.info.render.triangles;
    canvas.knStatistik.aufrufe = renderer.info.render.calls;
    canvas.knStatistik.bilder += 1;
    traktorBox();
    naehe(zu);
    schreibe(anker, kam.kamera, breite, hoehe, PLAN.anker, nah, welt);
    return { unterwegs, uhr };
  }

  // One frame: compiles the shaders and fills the canvas before it fades in.
  function erstesBild() {
    letzteFahrt = -1;
    zeichne(scroll.lies(), 0, performance.now());
    if (shaderFehler) throw new Error('kn buehne: a shader did not compile');
    if (renderer.getContext().isContextLost()) throw new Error('kn buehne: the WebGL context is lost');
  }

  function aus(grund) {
    laeuft = false;
    halte();
    loesche(anker);
    melde('aus', grund);
  }

  // The economy level: pixel ratio 1, fewer instances (whoever registered
  // with welt.beimSparen thins out its own).
  function spare() {
    spar = true;
    welt.sparsam = true;
    renderer.setPixelRatio(1);
    renderer.setSize(breite, hoehe, false);
    for (const fn of sparer) {
      try { fn(welt); } catch (fehler) { console.error('kn buehne: sparen', fehler); }
    }
  }

  // Mean time between frames over the first 60 that follow each other:
  // above 22 ms the stage drops to the economy level, above 40 ms after
  // that it gives up for this session.
  function miss(ms) {
    if (!messen) return;
    bilder += 1;
    dauer += ms;
    if (bilder < 60) return;
    const mittel = dauer / bilder;
    bilder = 0;
    dauer = 0;
    if (!spar && mittel > 22) { spare(); return; }
    messen = false;
    if (spar && mittel > 40) {
      try { window.sessionStorage.setItem(MERKER, '1'); } catch (e) { /* private mode */ }
      aus('langsam');
    }
  }

  let nurUhr = false;       // the last frame was asked for by the clock only
  function bild(zeit) {
    rahmen = 0;
    if (steht()) return;
    // A frame for the chugging alone waits for its turn (30 a second).
    if (nurUhr && letzte > 0 && zeit - letzte < TUCKERN - 1) { wecke(); return; }
    const zu = scroll.lies();
    const folgt = letzte > 0 && zeit - letzte < 250;
    const dt = folgt ? (zeit - letzte) / 1000 : 0;
    letzte = zeit;
    const { unterwegs, uhr } = zeichne(zu, dt, zeit);
    if (folgt && !nurUhr) miss(dt * 1000);
    nurUhr = !unterwegs && zu.tempo === 0 && uhr;
    if (laeuft && (unterwegs || zu.tempo !== 0 || uhr)) wecke();
    else letzte = 0;
  }

  // The canvas follows the stage (100lvh). A phone's address bar changes
  // the large viewport but not the small one (100svh, .kn-mass): at the
  // same width and the same small viewport the size is left alone. Every
  // other change (a desk window, the developer tools) is followed.
  let kleinZuletzt = -1;
  function groesse(erzwingen) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const klein = (mass ? mass.getBoundingClientRect().height : 0) || h;
    if (!erzwingen && w === breite && Math.abs(klein - kleinZuletzt) < 0.5) return;
    breite = w;
    hoehe = h;
    kleinZuletzt = klein;
    renderer.setPixelRatio(pixel(w, h));
    renderer.setSize(w, h, false);
    const unten = probe.getBoundingClientRect().height || 0;
    basis = blick({ w, h, svh: klein, unten });
    kam.setzeGroesse(w, h, basis.horizontPx);
    letzteFahrt = -1;
    letzte = 0;
    wecke();
  }

  // ---- Listeners ----

  const ab = [];
  function hoere(ziel, typ, fn) {
    ziel.addEventListener(typ, fn);
    ab.push(() => ziel.removeEventListener(typ, fn));
  }

  ab.push(scroll.aufTakt(() => { bewegtZuletzt = performance.now(); nurUhr = false; wecke(); }));
  hoere(window, 'resize', () => groesse(false));
  hoere(document, 'visibilitychange', () => { letzte = 0; bewegtZuletzt = performance.now(); wecke(); });
  hoere(document, 'kn:dialog', (e) => {
    pause.dialog = !!(e.detail && e.detail.offen);
    letzte = 0;
    wecke();
  });
  // Motion switched off: the drawings come back. Switched on again: one
  // fresh frame, then the canvas.
  hoere(document, 'kn:bewegung', (e) => {
    const still = !(e.detail && e.detail.an);
    if (still === pause.ruhe || !laeuft) return;
    pause.ruhe = still;
    if (still) { halte(); loesche(anker); melde('aus', 'ruhe'); return; }
    if (pause.kontext) return;
    try { erstesBild(); melde('bereit'); wecke(); } catch (fehler) { console.error('kn buehne', fehler); aus('fehler'); }
  });
  hoere(document, 'kn:neu', () => {
    loesche(anker);
    anker = sammle();
    letzteFahrt = -1;
    wecke();
  });
  hoere(document, 'kn:zeig', (e) => {
    const d = e.detail || {};
    if (d.an) welt.aktiv = d.name || '';
    else if (welt.aktiv === d.name) welt.aktiv = '';
    material.uniforms.uHebe.value = parzelle(welt.aktiv);
    const ort = orte.get(d.id);
    if (ort && typeof ort.zeig === 'function') {
      try { ort.zeig(d.name, !!d.an, welt); } catch (fehler) { console.error(`kn buehne: zeig ${d.id}`, fehler); }
    }
    wecke();
  });
  hoere(document, 'kn:abo', (e) => {
    const b = e.detail && Array.isArray(e.detail.bausteine) ? e.detail.bausteine : [];
    welt.bausteine = b.map(String);
    wecke();
  });
  hoere(canvas, 'webglcontextlost', (e) => {
    e.preventDefault();
    pause.kontext = true;
    halte();
    loesche(anker);
    melde('aus', 'kontext');
  });
  hoere(canvas, 'webglcontextrestored', () => {
    pause.kontext = false;
    if (pause.ruhe || !laeuft) return;
    try { erstesBild(); melde('bereit'); wecke(); } catch (fehler) { console.error('kn buehne', fehler); aus('kontext'); }
  });

  function stopp() {
    laeuft = false;
    halte();
    loesche(anker);
    schreibeHorizont(null);
    for (const fn of ab) fn();
    probe.remove();
    netz.geometry.dispose();
    licht.geometry.dispose();
    szene.traverse((o) => { if (o.isMesh && o !== netz && o !== licht && o.geometry) o.geometry.dispose(); });
    material.entsorge();
    renderer.dispose();
  }

  // ---- The horizon for the CSS sky ----

  const himmel = canvas.parentElement;
  let horizontText = '';
  function schreibeHorizont(px) {
    const text = px === null || !Number.isFinite(px) ? '' : `${Math.round(px * 2) / 2}px`;
    if (!himmel || text === horizontText) return;
    horizontText = text;
    if (text) himmel.style.setProperty('--kn-horizont-ist', text);
    else himmel.style.removeProperty('--kn-horizont-ist');
  }

  // ---- First frame ----

  try {
    groesse(true);
    halte();
    erstesBild();
  } catch (fehler) {
    stopp();
    throw fehler;
  }
  if (pause.ruhe) { loesche(anker); melde('aus', 'ruhe'); } else { melde('bereit'); wecke(); }

  return { stopp };
}
