// The scroll driver of /neu/. One passive scroll listener, one frame per
// change, no three.js. The scroll is the throttle of the ride: it measures
// the scenes ([data-kn-szene]) and their boards (.kn-tafel with
// data-kn-von, data-kn-bis) and writes
//
//   --p           on each scene, 0 to 1: its progress. In the ride from the
//                 moment its top reaches the top of the screen over its way
//                 (the scene sticks meanwhile); in the reading version while
//                 the middle line of the screen runs from its top to its bottom
//   data-kn-dran  on the scene that sticks (ride only)
//   --kn-zugabe   on each scene: the way its rolling boards need, in px
//   data-kn-an    on each board while p lies in its time, and kn:tafel
//                 { el, an } on document at every change (ride only)
//   --kn-tp       on each board near the current scene: progress within
//                 its time, 0 to 1
//   --kn-rollpx   on each rolling board: how far its content has rolled, px
//   --kn-seite, --kn-tag, --kn-nacht  on every [data-kn-zeit] element
//
// and on <html> the classes kn-nachtmodus (the night is half down) and
// kn-am-ziel (the last scene at p 0.9 or more, ride only).
//
// Rolling: a board with data-kn-rolle whose content is taller than the
// board rolls its content up 1 to 1 with the scroll from a tenth into its
// time to a tenth before its end, while p runs through that part of its
// time; the scene is lengthened or shortened so that part takes exactly
// the overhang (at least a third of its planned way). So what is built
// meanwhile (the farm shop's sign) is built while one reads, and the ride
// goes on right after the last line.
//
// Everyone else listens through aufTakt() and reads lies().

const wurzel = document.documentElement;
const szenen = [];
const tafeln = [];
const zeiten = [];
const hoerer = new Set();

// The one state object, handed to every listener; read it, do not keep it.
const zustand = {
  szene: '',      // id of the current scene
  index: 0,       // its index
  p: 0,           // its progress, 0 to 1
  fahrt: 0,       // the ride as a whole: index + p, 0 to the number of scenes
  halt: false,    // p lies in the stop of the scene
  szenen: [],     // [{ id, halt: [von, bis] | null, tag: [a, b], strecke: [svh desk, svh phone] }], fixed after starte()
  seite: 0,       // progress of the whole page
  tag: 0,         // time of day, 0 sunrise to 1 night
  nacht: 0,       // 0 day, 1 night
  tempo: 0,       // scroll speed in viewport heights per second, signed, smoothed
  breit: false,   // viewport at least 840 px wide (desk times and places)
  vw: 0,
  vh: 0,
  ruhe: false,    // motion is paused (system setting or the switch)
  modus: 'lesen', // 'fahrt' (html.kn-fahrt) or 'lesen'
};

let maxScroll = 1;
let kastenH = 1;
let geplant = false;
let messenGeplant = false;
let letztesY = 0;
let letzteZeit = 0;
let gemessenBreite = 0;
let gemessenKlein = 0;
let gestartet = false;
let beobachter = null;
let beobachtet = '';
// The last jump (springe) while it is under way: when the page is measured
// anew meanwhile (a picture or a font arrives, a board's overhang changes),
// the scroll is aimed again at the same place, or it would land beside it.
// Any input of the visitor ends it.
let sprung = null;
const SPRUNG_MS = 2500;
// How far before its time a board on posts may show while its post is in view.
const VORLAUF = 0.2;

const klemme = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const runde = (v) => Math.round(v * 1000) / 1000;
const zahl = (text, ersatz) => {
  const v = parseFloat(text);
  return Number.isFinite(v) ? v : ersatz;
};

function setze(el, name, wert, merker, einheit = '') {
  const text = String(runde(wert)) + einheit;
  if (el[merker] === text) return;
  el[merker] = text;
  el.style.setProperty(name, text);
}
function nimmWeg(el, name, merker) {
  if (el[merker] === undefined) return;
  el[merker] = undefined;
  el.style.removeProperty(name);
}

// The time of a board in p, by the width of the screen.
function zeit(t) {
  return zustand.breit ? [t.von, t.bis] : [t.vonM, t.bisM];
}
// Where a rolling board starts to roll: a tenth into its time, so it is
// in and settled, but the reader need not scroll on through still air
// before its content moves (half its time was too long).
function mitte(t) {
  const [von, bis] = zeit(t);
  return von + (bis - von) * 0.1;
}
// The part of its time over which a rolling board rolls: from a tenth in to
// a tenth before its end.
function fenster(t) {
  const [von, bis] = zeit(t);
  return [mitte(t), bis - (bis - von) * 0.1];
}

function sammle() {
  document.querySelectorAll('[data-kn-szene]').forEach((el, index) => {
    const halt = (el.dataset.knHalt || '').trim().split(/\s+/).map(Number);
    const sz = {
      el,
      id: el.id,
      index,
      tag0: zahl(el.dataset.knTag0, 0),
      tag1: zahl(el.dataset.knTag1, 0),
      halt: halt.length === 2 && halt.every(Number.isFinite) ? halt : null,
      oben: 0, hoehe: 1, s0: 0, S: 1, Z: 0,
      tafeln: [],
      rollen: [],
      pRoh: 0,
    };
    szenen.push(sz);
    for (const t of el.querySelectorAll('.kn-tafel[data-kn-von]')) {
      const von = zahl(t.dataset.knVon, 0);
      const bis = zahl(t.dataset.knBis, 1);
      const rec = {
        el: t,
        szene: sz,
        von,
        bis,
        vonM: zahl(t.dataset.knVonM, von),
        bisM: zahl(t.dataset.knBisM, bis),
        rolle: t.hasAttribute('data-kn-rolle'),
        inhalt: t.querySelector(':scope > .kn-tafel__inhalt'),
        r: 0,       // overhang in px
        ziel: 0,    // more roll at the goal, where the foot makes it lower
        an: false,
        // A poster or sign on posts stays up past its time while its
        // anchor is in the picture, so no bare posts are left behind.
        bleibt: t.classList.contains('kn-anker') && (t.classList.contains('kn-tafel--plakat') || t.classList.contains('kn-tafel--schild')),
      };
      t._knTafel = rec;
      sz.tafeln.push(rec);
      tafeln.push(rec);
    }
  });
  zustand.szenen = szenen.map((s) => ({
    id: s.id,
    halt: s.halt,
    tag: [s.tag0, s.tag1],
    // Its scroll way in svh, desk and phone (layouts/neu.html writes it).
    strecke: [zahl(s.el.style.getPropertyValue('--kn-strecke-d'), 200), zahl(s.el.style.getPropertyValue('--kn-strecke-m'), 200)],
  }));
}

function schalte(t, an) {
  if (t.an === an) return;
  t.an = an;
  t.el.toggleAttribute('data-kn-an', an);
  document.dispatchEvent(new CustomEvent('kn:tafel', { detail: { el: t.el, an } }));
}

// The small viewport (100svh) as the stage measures it; 0 in the reading
// version, where the stage is hidden.
function kleineHoehe() {
  const m = document.querySelector('.kn-mass');
  return m ? m.getBoundingClientRect().height : 0;
}

// How far the content of a rolling board reaches below the board, in px.
function ueberhang(t) {
  const unten = parseFloat(getComputedStyle(t.el).paddingBottom) || 0;
  return Math.max(0, Math.round(t.inhalt.offsetTop + t.inhalt.offsetHeight + unten - t.el.clientHeight));
}

function messen() {
  messenGeplant = false;
  const vh = window.innerHeight;
  const vw = wurzel.clientWidth;
  gemessenBreite = vw;
  gemessenKlein = kleineHoehe();
  zustand.vw = vw;
  zustand.vh = vh;
  zustand.breit = vw >= 840;
  zustand.modus = wurzel.classList.contains('kn-fahrt') ? 'fahrt' : 'lesen';
  const fahrt = zustand.modus === 'fahrt';

  // First read every overhang, then write every lengthening, then read the
  // positions: one forced layout, not one per board.
  const kasten0 = szenen.length ? szenen[0].el.querySelector('.kn-szene__buehne') : null;
  const kastenH0 = fahrt && kasten0 ? Math.max(1, kasten0.offsetHeight) : vh;
  for (const sz of szenen) sz.S0 = Math.max(1, sz.el.offsetHeight - kastenH0 - (sz.Z || 0));
  for (const t of tafeln) {
    t.r = 0;
    t.z = 0;
    t.ziel = 0;
    if (!fahrt || !t.rolle || !t.inhalt) continue;
    t.r = ueberhang(t);
  }
  for (const sz of szenen) {
    sz.rollen = sz.tafeln.filter((t) => t.r > 0).sort((a, b) => mitte(a) - mitte(b));
    // A rolling board runs through its time while its content rolls 1 to 1:
    // its way is the overhang (at least a third of its time), so the
    // scene grows by z where the content is longer than the time, and
    // shrinks where it is shorter. Nothing stands still after the roll.
    for (const t of sz.rollen) {
      const [a0, b1] = fenster(t);
      const frei = (b1 - a0) * sz.S0;
      t.W = Math.max(t.r, frei / 3);
      t.z = Math.round(t.W - frei);
    }
    sz.Z = sz.rollen.reduce((summe, t) => summe + t.z, 0);
    if (fahrt && sz.Z !== 0) setze(sz.el, '--kn-zugabe', sz.Z, '_knZ', 'px');
    else nimmWeg(sz.el, '--kn-zugabe', '_knZ');
  }

  const y = window.scrollY;
  maxScroll = Math.max(1, wurzel.scrollHeight - vh);
  const kasten = szenen.length ? szenen[0].el.querySelector('.kn-szene__buehne') : null;
  kastenH = fahrt && kasten ? Math.max(1, kasten.offsetHeight) : vh;
  for (const sz of szenen) {
    const r = sz.el.getBoundingClientRect();
    sz.oben = r.top + y;
    sz.hoehe = r.height;
    if (fahrt) {
      sz.s0 = sz.oben;
      sz.S = Math.max(1, sz.hoehe - kastenH - sz.Z);
    } else {
      sz.s0 = sz.oben - vh / 2;
      sz.S = Math.max(1, sz.hoehe);
    }
  }
  // The last scene ends where the page ends (on a phone the screen can be
  // taller than the small viewport the boxes are measured in).
  const letzte = szenen[szenen.length - 1];
  if (letzte && fahrt) letzte.S = Math.max(1, Math.min(letzte.S, maxScroll - letzte.s0 - letzte.Z));

  if (!fahrt) {
    for (const t of tafeln) {
      schalte(t, false);
      nimmWeg(t.el, '--kn-rollpx', '_knRoll');
    }
    for (const sz of szenen) sz.el.removeAttribute('data-kn-dran');
    wurzel.classList.remove('kn-am-ziel');
  }
  beobachte();
  plane();
  if (sprung && performance.now() < sprung.bis) ziele(sprung, false);
  else sprung = null;
}

// The page and, in the ride, every rolling board and its content (an
// answer opened inside it does not change the height of the page; the
// stage writes an anchor that makes the board lower; the foot folds out at
// the goal). Observed again only when the version changes: every new
// observation reports once.
function beobachte() {
  if (!beobachter || beobachtet === zustand.modus) return;
  beobachtet = zustand.modus;
  beobachter.disconnect();
  beobachter.observe(document.body);
  if (zustand.modus !== 'fahrt') return;
  for (const t of tafeln) {
    if (!t.rolle || !t.inhalt) continue;
    beobachter.observe(t.el);
    beobachter.observe(t.inhalt);
  }
}

// A rolling board changed its size: measure again when its overhang
// changed. At the goal the foot makes the boards of the last scene lower;
// measuring then would lengthen the scene, move p back under 0.9 and fold
// the foot in again. So there the content only rolls on by what is
// missing (t.ziel), and the scene stays as it is.
function beiBeobachtung(eintraege) {
  if (zustand.modus !== 'fahrt') { planeMessen(); return; }
  const amZiel = wurzel.classList.contains('kn-am-ziel');
  const letzte = szenen[szenen.length - 1];
  let neu = false;
  let ziel = false;
  for (const e of eintraege) {
    const el = e.target;
    const t = el._knTafel || (el.parentElement && el.parentElement._knTafel);
    if (!t || !t.rolle || !t.inhalt) { neu = true; continue; }
    const h = ueberhang(t);
    if (amZiel && t.szene === letzte) {
      const mehr = Math.max(0, h - t.r);
      if (mehr !== t.ziel) { t.ziel = mehr; ziel = true; }
      continue;
    }
    if (t.ziel) { t.ziel = 0; ziel = true; }
    if (Math.abs(h - t.r) >= 2) neu = true;
  }
  if (neu) planeMessen();
  else if (ziel) plane();
}

function planeMessen() {
  if (messenGeplant) return;
  messenGeplant = true;
  requestAnimationFrame(messen);
}

// Scroll way d within a scene -> p, and how far each rolling board has
// rolled. Rolls happen in the order of the middles of their times.
function stelle(sz, d) {
  let rest = 0;
  let p = null;
  const roll = new Map();
  for (const t of sz.rollen) {
    const [a0, b1] = fenster(t);
    const anfang = a0 * sz.S + rest;
    if (p !== null || d < anfang) { roll.set(t, 0); continue; }
    if (d <= anfang + t.W) {
      p = a0 + ((d - anfang) / t.W) * (b1 - a0);
      roll.set(t, Math.min(t.r, d - anfang));
    } else {
      roll.set(t, t.r);
      rest += t.z;
    }
  }
  if (p === null) p = (d - rest) / sz.S;
  return { p, roll };
}

function takt(jetzt) {
  geplant = false;
  const vh = zustand.vh || window.innerHeight;
  const y = klemme(window.scrollY, 0, maxScroll);
  const dt = Math.min(100, Math.max(1, jetzt - letzteZeit));
  const roh = ((y - letztesY) / vh) / (dt / 1000);
  letztesY = y;
  letzteZeit = jetzt;
  zustand.tempo += (roh - zustand.tempo) * 0.2;
  if (Math.abs(zustand.tempo) < 0.002) zustand.tempo = 0;
  const fahrt = zustand.modus === 'fahrt';

  // The current scene: the last one whose way has begun.
  let aktiv = szenen[0];
  if (!aktiv) return;
  for (const sz of szenen) if (y >= sz.s0 - 0.5) aktiv = sz;

  for (const sz of szenen) {
    const { p, roll } = stelle(sz, y - sz.s0);
    sz.pRoh = p;
    setze(sz.el, '--p', klemme(p), '_knP');
    if (fahrt) sz.el.toggleAttribute('data-kn-dran', sz === aktiv);
    if (Math.abs(sz.index - aktiv.index) > 1) continue;
    for (const t of sz.tafeln) {
      const [von, bis] = zeit(t);
      setze(t.el, '--kn-tp', klemme((p - von) / Math.max(0.0001, bis - von)), '_knTp');
      const mehr = wurzel.classList.contains('kn-am-ziel') ? t.ziel : 0;
      if (fahrt && (t.r > 0 || mehr > 0)) setze(t.el, '--kn-rollpx', (roll.get(t) || 0) + mehr, '_knRoll', 'px');
      else nimmWeg(t.el, '--kn-rollpx', '_knRoll');
      // Shown only while the scene sticks, and only in the ride. The time
      // is half open, so two boards that follow each other (one ends where
      // the next begins) never show at once; a time that ends at 1 stays
      // to the end, also where p runs a little over 1 at the end of the page.
      const imZeit = fahrt && sz === aktiv && p >= von && (p < bis || bis >= 1);
      // Boards on posts ride with the land: they come in from the right a
      // little before their time (VORLAUF) and leave to the left after it,
      // as long as their post is in the picture.
      const vorher = sz === aktiv && p < von && p >= von - VORLAUF;
      const nachher = t.an && (sz === aktiv ? p >= bis : sz.index < aktiv.index);
      // Only from 840 px: on a phone these boards stand in the sky, not on posts.
      schalte(t, imZeit || (fahrt && zustand.breit && t.bleibt && (vorher || nachher) && t.el.hasAttribute('data-kn-sicht')));
    }
  }
  // Boards further away are off.
  for (const t of tafeln) if (t.an && Math.abs(t.szene.index - aktiv.index) > 1) schalte(t, false);

  const p = klemme(aktiv.pRoh);
  zustand.szene = aktiv.id;
  zustand.index = aktiv.index;
  zustand.p = p;
  zustand.fahrt = aktiv.index + p;
  zustand.halt = !!aktiv.halt && p >= aktiv.halt[0] && p <= aktiv.halt[1];
  zustand.seite = y / maxScroll;
  // In the reading version the sky changes from scene to scene, not in between.
  const anteil = fahrt ? p : 0.5;
  zustand.tag = aktiv.tag0 + (aktiv.tag1 - aktiv.tag0) * anteil;
  zustand.nacht = klemme((zustand.tag - 0.84) / 0.12);

  for (const el of zeiten) {
    setze(el, '--kn-seite', zustand.seite, '_knSeite');
    setze(el, '--kn-tag', zustand.tag, '_knTag');
    setze(el, '--kn-nacht', zustand.nacht, '_knNacht');
  }
  wurzel.classList.toggle('kn-nachtmodus', zustand.nacht >= 0.5);
  wurzel.classList.toggle('kn-am-ziel', fahrt && aktiv.index === szenen.length - 1 && p >= 0.9);

  // At the end of the page the foot pushes the last scene's box up; the
  // stage rides up with it by the same way (--kn-hub), so the tractor
  // stands on the foot instead of sinking behind it.
  const buehne = document.getElementById('kn-buehne');
  if (buehne) {
    const letzte = szenen[szenen.length - 1];
    const kasten = fahrt && letzte && aktiv === letzte ? letzte.el.querySelector('.kn-szene__buehne') : null;
    const hub = kasten ? Math.max(0, -kasten.getBoundingClientRect().top) : 0;
    if (hub > 0) setze(buehne, '--kn-hub', hub, '_knHub', 'px');
    else nimmWeg(buehne, '--kn-hub', '_knHub');
  }

  for (const fn of hoerer) fn(zustand);

  // Keep going until the speed has run out, so listeners see it reach zero.
  if (zustand.tempo !== 0) plane();
}

function plane() {
  if (geplant) return;
  geplant = true;
  requestAnimationFrame(takt);
}

function beiGroesse() {
  // A phone's address bar sliding in or out changes the large viewport and
  // window.innerHeight, but not the small one (100svh), in which every
  // scene is measured: no new measuring for that, or the ride would jump.
  // Any other change of height (a desk window, the developer tools) moves
  // the scenes and is measured. The reading version has no stage and no
  // sticky box; there every change is measured.
  const klein = kleineHoehe();
  if (wurzel.clientWidth === gemessenBreite && klein > 0 && Math.abs(klein - gemessenKlein) < 0.5) return;
  messen();
}

// Start once the document is parsed. Safe to call twice.
export function starte() {
  if (gestartet) return;
  gestartet = true;
  sammle();
  zeiten.push(...document.querySelectorAll('[data-kn-zeit]'));
  letzteZeit = performance.now();
  letztesY = window.scrollY;
  window.addEventListener('scroll', plane, { passive: true });
  for (const typ of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    window.addEventListener(typ, () => { sprung = null; }, { passive: true, capture: true });
  }
  window.addEventListener('resize', beiGroesse);
  window.addEventListener('load', messen);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(messen);
  // Anything that changes the height of the page or of a rolling board (an
  // opened answer, a loaded picture) moves the scenes.
  if ('ResizeObserver' in window) beobachter = new ResizeObserver(beiBeobachtung);
  messen();
}

// fn(zustand) runs on every frame in which something changed. Returns the
// function that stops it.
export function aufTakt(fn) {
  hoerer.add(fn);
  return () => hoerer.delete(fn);
}

// The state right now.
export function lies() {
  return zustand;
}

// Pause or resume everything that follows the scroll.
export function setzeRuhe(an) {
  zustand.ruhe = !!an;
  plane();
}

// Measure again: after a change the observer cannot see, and after the
// version of the page changed (main.js does that).
export function neuMessen() {
  messen();
}

// Scrolls to a place of the ride.
//   ziel   id of a scene
//   p      progress to land on. Without it: the start of the scene's stop
//          (without a stop 0.1), but not before the board that carries the
//          scene's headline shows, so one arrives where there is something
//          to read
//   el     an element in a board of that scene: lands where the board
//          shows (the middle of its time) and, in a rolling board, with the
//          element in the middle of the board
//   sanft  scroll smoothly (only while motion is on)
// In the reading version it scrolls to the element, or to the scene.
export function springe(ziel, { p, el, sanft = false } = {}) {
  if (!szenen.some((s) => s.id === ziel)) return;
  sprung = { ziel, p, el, sanft, bis: performance.now() + SPRUNG_MS, top: null };
  ziele(sprung, true);
}

// Scrolls to the place of a jump; `immer`: also when it has not moved.
function ziele(sp, immer) {
  const { ziel, p, el, sanft } = sp;
  const sz = szenen.find((s) => s.id === ziel);
  if (!sz) return;
  const verhalten = sanft && !zustand.ruhe ? 'smooth' : 'instant';
  const kopf = (document.querySelector('.kn-kopf') || {}).offsetHeight || 0;
  let top;
  if (zustand.modus === 'fahrt') {
    let pz = typeof p === 'number' ? p : null;
    let zielTafel = null;
    let rollZiel = 0;
    const tafel = el && el.closest ? el.closest('.kn-tafel') : null;
    const rec = tafel && tafel._knTafel && tafel._knTafel.szene === sz ? tafel._knTafel : null;
    if (rec) {
      pz = mitte(rec);
      zielTafel = rec;
      if (rec.r > 0 && rec.inhalt && el !== tafel) {
        const innen = el.getBoundingClientRect().top - rec.inhalt.getBoundingClientRect().top;
        const sicht = rec.el.clientHeight - rec.inhalt.offsetTop;
        rollZiel = klemme(innen + el.offsetHeight / 2 - sicht / 2, 0, rec.r);
      }
    }
    if (pz === null) {
      pz = sz.halt ? sz.halt[0] : 0.1;
      const titel = document.getElementById(`kn-${sz.id}-titel`);
      const traeger = titel && titel.closest('.kn-tafel');
      if (traeger && traeger._knTafel) {
        const [von, bis] = zeit(traeger._knTafel);
        if (von > pz) pz = Math.min(bis, von + 0.02);
        // Its time ends at or before the stop (on a phone a title may give
        // way to the cards of the stop): land just before that end.
        else if (bis <= pz) pz = Math.max(von, bis - 0.02);
      }
    }
    // Way within the scene: p times the way, plus every roll completed
    // before p, plus the roll wanted in the target board.
    let d = klemme(pz) * sz.S;
    for (const t of sz.rollen) {
      if (t === zielTafel) d += rollZiel;
      else if (mitte(t) < pz) d += t.r;
    }
    top = sz.s0 + d;
  } else if (el && el.getBoundingClientRect) {
    top = el.getBoundingClientRect().top + window.scrollY - kopf - 16;
  } else {
    const anteil = typeof p === 'number' ? klemme(p) : 0;
    top = sz.oben - kopf + anteil * Math.max(0, sz.hoehe - zustand.vh + kopf);
  }
  const neu = klemme(Math.round(top), 0, maxScroll);
  if (!immer && sp.top !== null && Math.abs(neu - sp.top) < 2) return;
  sp.top = neu;
  window.scrollTo({ top: neu, behavior: verhalten });
  plane();
}
