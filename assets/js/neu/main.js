// Entry of /neu/ (layouts/neu.html). Starts the scroll driver, keeps the
// version of the page (the ride or the reading version), wires what every
// scene shares, starts the scenes' own modules and, last and only in the
// ride, the stage with three.js. Without this script the page is the
// reading version and complete.
//
// Classes on <html>:
//   kn-js          scripts are on (set in the head)
//   kn-fahrt       the ride (set in the head, taken away and given back here)
//   kn-bereit      this module runs
//   kn-ruhe        motion is paused: system setting or the switch
//   kn-3d          the stage has drawn its first frame; drawings fade out
//   kn-nachtmodus  the night is half down (scroll.js)
//   kn-am-ziel     the ride has reached its goal (scroll.js)
//
// Events on document, all CustomEvent with a detail:
//   kn:tafel     { el, an }             a board comes or goes (scroll.js)
//   kn:zeig      { id, name, an }       an element with data-kn-zeig is pointed at,
//                                        focused, its board is on (ride) or it
//                                        crosses the middle of the screen (reading)
//   kn:bewegung  { an }                 motion switched on or off
//   kn:dialog    { offen }              the contact dialog opened or closed
//   kn:buehne    { zustand, grund }     from the stage: 'bereit' or 'aus'
//   kn:neu       {}                     the version changed; anchors are to be
//                                        collected again

import { starte, aufTakt, lies, setzeRuhe, neuMessen, springe } from 'kn/scroll';

const wurzel = document.documentElement;
const plan = JSON.parse((document.getElementById('kn-plan') || {}).textContent || '{}');
const mqRuhe = window.matchMedia('(prefers-reduced-motion: reduce)');
const MERKER = 'kn-ruhe';

function melde(typ, detail) {
  document.dispatchEvent(new CustomEvent(`kn:${typ}`, { detail }));
}
function hoere(typ, fn) {
  const h = (e) => fn(e.detail || {}, e);
  document.addEventListener(`kn:${typ}`, h);
  return () => document.removeEventListener(`kn:${typ}`, h);
}
const fahrt = () => wurzel.classList.contains('kn-fahrt');

// ---- Version: the ride or the reading version ----

function gemerkt() {
  try { return window.localStorage.getItem(MERKER) === '1'; } catch (e) { return false; }
}
let vonHand = gemerkt();
let geladen = false;      // the page has loaded and had an idle moment
let buehne = null;        // the running stage
let buehneLaedt = false;
let buehneAus = false;    // the stage gave up for a reason other than rest
const ruhe = () => vonHand || mqRuhe.matches;

// What the head script checks, without the wish for rest.
function fahrtMoeglich() {
  const s = window.HTMLScriptElement;
  return !(navigator.connection && navigator.connection.saveData)
    && 'WebGL2RenderingContext' in window
    && 'IntersectionObserver' in window
    && !!(window.CSS && CSS.supports('position', 'sticky') && CSS.supports('color', 'light-dark(#000,#fff)'))
    && !!(s && s.supports && s.supports('importmap'));
}

// Changes the version and keeps the scene one was in on the screen.
function setzeFassung(an) {
  if (an === fahrt()) return;
  const z = lies();
  const stelle = { id: z.szene, p: z.p };
  wurzel.classList.toggle('kn-fahrt', an);
  if (!an) wurzel.classList.remove('kn-3d', 'kn-am-ziel');
  neuMessen();
  if (stelle.id) springe(stelle.id, { p: stelle.p });
  melde('neu', {});
}

function setzeBewegung() {
  const still = ruhe();
  wurzel.classList.toggle('kn-ruhe', still);
  setzeRuhe(still);
  // The switch says what it does: stop the motion, or (motion stopped by
  // the visitor) start the ride again. Its first words are kept.
  for (const knopf of document.querySelectorAll('[data-kn-ruhe]')) {
    if (!knopf.dataset.knAnhalten) knopf.dataset.knAnhalten = knopf.textContent;
    knopf.textContent = vonHand && knopf.dataset.knWieder ? knopf.dataset.knWieder : knopf.dataset.knAnhalten;
    knopf.disabled = mqRuhe.matches && !vonHand;
  }
  melde('bewegung', { an: !still });
  setzeFassung(!still && !buehneAus && fahrtMoeglich());
  if (!still && geladen) starteBuehne();
}
for (const knopf of document.querySelectorAll('[data-kn-ruhe]')) {
  knopf.addEventListener('click', () => {
    vonHand = !vonHand;
    try { window.localStorage.setItem(MERKER, vonHand ? '1' : '0'); } catch (e) { /* private mode */ }
    setzeBewegung();
  });
}
mqRuhe.addEventListener('change', setzeBewegung);

// At the end of the ride (the foot): on to the start page of the site.
// Only if the visitor asks for it ("next time straight to the page") the
// browser keeps a note (kn-fahrt-aus, nothing goes to the server); the
// head script of /neu/ then sends the visitor on to the page at once,
// /neu/?fahrt brings the ride back and takes the note away.
const FAHRT_AUS = 'kn-fahrt-aus';
for (const knopf of document.querySelectorAll('[data-kn-direkt]')) {
  knopf.addEventListener('click', () => {
    try { window.localStorage.setItem(FAHRT_AUS, '1'); } catch (e) { /* private mode */ }
    window.location.href = knopf.dataset.knDirekt;
  });
}

// ---- What scenes share ----

// Reading version: [data-kn-da] gets the class kn-da once it has entered
// the viewport. In the ride it stands as it is.
function richteEinblenden() {
  const alle = document.querySelectorAll('[data-kn-da]');
  if (!('IntersectionObserver' in window)) { alle.forEach((el) => el.classList.add('kn-da')); return; }
  const io = new IntersectionObserver((eintraege) => {
    for (const e of eintraege) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('kn-da');
      io.unobserve(e.target);
    }
  // No threshold: a block taller than the screen would never reach a share
  // of itself. It counts as entered once its top is 12 % above the lower edge.
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  alle.forEach((el) => io.observe(el));
}

// [data-kn-zeig="name"] tells the stage (and CSS, through data-kn-aktiv)
// that it is meant: by pointer, by focus, in the ride while its board is
// on, in the reading version on its way through the middle of the screen
// (that is how touch screens get it).
function zeig(id, name, an) {
  melde('zeig', { id, name, an });
}
function richteZeigen() {
  const alle = document.querySelectorAll('[data-kn-zeig]');
  const gruende = new WeakMap();
  function schalte(el, grund, an) {
    const menge = gruende.get(el) || new Set();
    gruende.set(el, menge);
    const vorher = menge.size > 0;
    if (an) menge.add(grund); else menge.delete(grund);
    const jetzt = menge.size > 0;
    if (vorher === jetzt) return;
    el.toggleAttribute('data-kn-aktiv', jetzt);
    const heim = el.closest('[data-kn-szene]');
    zeig(heim ? heim.id : '', el.dataset.knZeig, jetzt);
  }
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((eintraege) => {
      for (const e of eintraege) schalte(e.target, 'mitte', e.isIntersecting && !fahrt());
    }, { rootMargin: '-45% 0px -45% 0px' })
    : null;
  alle.forEach((el) => {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') schalte(el, 'zeiger', true); });
    el.addEventListener('pointerleave', () => schalte(el, 'zeiger', false));
    el.addEventListener('focusin', () => schalte(el, 'fokus', true));
    el.addEventListener('focusout', () => schalte(el, 'fokus', false));
    if (io) io.observe(el);
  });
  hoere('tafel', ({ el, an }) => {
    if (el && el.hasAttribute('data-kn-zeig')) schalte(el, 'tafel', an);
  });
  hoere('neu', () => {
    if (!fahrt()) return;
    for (const el of alle) schalte(el, 'mitte', false);
  });
}

// The contact dialog (layouts/_partials/kontakt-dialog.html in the foot,
// opened by assets/js/kontakt.js): a link with data-kn-nachricht puts its
// text into the message field, unless the visitor has written something of
// their own.
let letzteVorlage = '';
function nachricht(text) {
  const feld = document.querySelector('#kit-kontakt textarea[name="message"]');
  if (!feld) return;
  if (feld.value && feld.value !== letzteVorlage) return;
  feld.value = text;
  letzteVorlage = text;
}
function richteDialog() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest ? e.target.closest('a[data-kit-dialog][data-kn-nachricht]') : null;
    if (link) nachricht(link.dataset.knNachricht);
  }, true);
  const dialog = document.getElementById('kit-kontakt');
  if (!dialog || !('MutationObserver' in window)) return;
  // The ride stays where it was: a phone scrolls the page behind the dialog
  // (the keyboard, a swipe), and the scroll is the ride. So the place is
  // kept on opening and taken back on closing, also after the focus has
  // returned to the button that opened it.
  let stelle = null;
  new MutationObserver(() => {
    melde('dialog', { offen: dialog.open });
    if (dialog.open) { stelle = window.scrollY; return; }
    if (stelle === null) return;
    const y = stelle;
    stelle = null;
    const zurueck = () => window.scrollTo({ top: y, behavior: 'instant' });
    zurueck();
    requestAnimationFrame(() => requestAnimationFrame(zurueck));
  }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
}

// The head line marks the scene one is in.
function richteKopf() {
  const ziele = Array.from(document.querySelectorAll('[data-kn-ziel]'));
  if (!ziele.length) return;
  let letzter = null;
  aufTakt((z) => {
    if (z.szene === letzter) return;
    letzter = z.szene;
    for (const a of ziele) {
      if (a.dataset.knZiel === letzter) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  });
}


// ---- Jumps and focus in the ride ----

const szenenIds = new Set(Array.from(document.querySelectorAll('[data-kn-szene]'), (el) => el.id));

// A link to a scene (#zuhause from the head line or a signpost) lands at
// the stop of that scene, not at its top; a link to an element in a board
// lands where that board shows. Without the ride the anchor does its work.
function ziel(hash) {
  if (!hash || hash.length < 2) return null;
  let el = null;
  try { el = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return null; }
  if (!el) return null;
  if (szenenIds.has(el.id)) return { id: el.id, el: null, ziel: el };
  const heim = el.closest('[data-kn-szene]');
  if (!heim) return null;
  return { id: heim.id, el: el.closest('.kn-tafel') ? el : null, ziel: el };
}
function richteSpruenge() {
  document.addEventListener('click', (e) => {
    if (!fahrt() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link || link.hasAttribute('data-kit-dialog')) return;
    const z = ziel(link.getAttribute('href'));
    if (!z) return;
    e.preventDefault();
    springe(z.id, { el: z.el || undefined, sanft: true });
    try { history.pushState(null, '', `#${z.ziel.id}`); } catch (fehler) { /* sandboxed */ }
    // Keyboard and screen reader go on from the headline of the scene.
    const titel = z.el || document.getElementById(`kn-${z.id}-titel`);
    if (titel) {
      if (!titel.matches('a, button, input, select, textarea, summary, [tabindex]')) titel.setAttribute('tabindex', '-1');
      springend = true;
      titel.focus({ preventScroll: true });
      springend = false;
    }
  });
  // Opened with an anchor: the same in the ride, and once more after load,
  // because the browser scrolls to the anchor itself until then.
  const z = fahrt() ? ziel(location.hash) : null;
  if (z) {
    springe(z.id, { el: z.el || undefined });
    if (document.readyState !== 'complete') {
      window.addEventListener('load', () => { if (fahrt()) springe(z.id, { el: z.el || undefined }); }, { once: true });
    }
  }
}

// Focus in a board that does not show scrolls the ride to where it shows
// (in a rolling board so that the element stands in its middle).
let springend = false;
function richteFokus() {
  document.addEventListener('focusin', (e) => {
    if (springend || !fahrt()) return;
    const el = e.target;
    if (!el || !el.closest) return;
    // The contact dialog stands in the foot but is modal: focus in it must
    // not move the ride behind it.
    if (el.closest('dialog')) return;
    if (el.closest('.kn-fuss')) return;
    const tafel = el.closest('.kn-tafel');
    const heim = el.closest('[data-kn-szene]');
    if (!tafel || !heim) return;
    let weg = !tafel.hasAttribute('data-kn-an');
    if (!weg && tafel.hasAttribute('data-kn-rolle') && el !== tafel) {
      const a = tafel.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      weg = b.top < a.top || b.bottom > a.bottom;
    }
    if (weg) springe(heim.id, { el });
  });
}

// ---- The scenes' own modules ----

// What a scene module gets: export default function (el, kn) { ... }
const kn = { aufTakt, lies, ruhe, zeig, melde, hoere, nachricht, neuMessen, springe, fahrt };

function starteModule() {
  for (const id of plan.module || []) {
    const el = document.getElementById(id);
    if (!el) continue;
    import(`kn/abschnitt/${id}`)
      .then((m) => { if (typeof m.default === 'function') m.default(el, kn); })
      .catch((fehler) => console.error(`kn: abschnitt/${id}`, fehler));
  }
}

// ---- The stage ----

function buehneErlaubt() {
  if (!plan.szene || ruhe() || buehneAus || !fahrt()) return false;
  if (navigator.connection && navigator.connection.saveData) return false;
  return 'WebGL2RenderingContext' in window && !!document.getElementById('kn-canvas');
}

async function starteBuehne() {
  if (buehne || buehneLaedt || !buehneErlaubt()) return;
  buehneLaedt = true;
  try {
    const modul = await import('kn/szene/buehne');
    buehne = await modul.start({
      canvas: document.getElementById('kn-canvas'),
      mass: document.querySelector('.kn-mass'),
      scroll: { aufTakt, lies, springe },
      sparsam: (navigator.hardwareConcurrency || 8) <= 4 && (navigator.deviceMemory || 8) <= 2,
    });
  } catch (fehler) {
    console.error('kn: buehne', fehler);
    melde('buehne', { zustand: 'aus', grund: 'fehler' });
  }
  buehneLaedt = false;
}

// The stage is ready: the canvas fades in (only in the ride). It gave up
// (no WebGL, too slow, an error): it is stopped for good and the page
// turns to the reading version, at the same place. Rest ('ruhe') is the
// switch or the system, handled above. A lost context ('kontext') keeps
// the ride with its drawings and waits: the stage says 'bereit' again once
// the browser gives the context back.
hoere('buehne', (d) => {
  if (d.zustand === 'bereit') { wurzel.classList.toggle('kn-3d', fahrt()); return; }
  wurzel.classList.remove('kn-3d');
  if (d.zustand !== 'aus' || d.grund === 'ruhe' || d.grund === 'kontext') return;
  buehneAus = true;
  const alt = buehne;
  buehne = null;
  // Out of the stage's own call stack: it may be in the middle of a frame.
  if (alt) window.setTimeout(() => { try { alt.stopp(); } catch (fehler) { /* already gone */ } }, 0);
  setzeFassung(false);
});

// ---- Go ----

starte();
wurzel.classList.add('kn-bereit');
setzeBewegung();
richteEinblenden();
richteZeigen();
richteDialog();
richteKopf();
richteSpruenge();
richteFokus();
starteModule();

// three.js only after the page has loaded and the browser has a moment.
function spaeter() {
  const los = () => { geladen = true; starteBuehne(); };
  if ('requestIdleCallback' in window) window.requestIdleCallback(los, { timeout: 2000 });
  else window.setTimeout(los, 600);
}
if (document.readyState === 'complete') spaeter();
else window.addEventListener('load', spaeter, { once: true });
