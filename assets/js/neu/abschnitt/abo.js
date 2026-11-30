// Module of the scene "abo" (layouts/_partials/neu/abo.html): the
// house-IT subscription put together from building blocks.
//
// The checkboxes and the house in section work without this module (CSS
// :has). It adds what needs a script:
//   - the summary in words (#kn-abo-auswahl): "Ihr Abo: Grundlage, ..." with
//     the chosen names in the order of the form, or the text for no choice
//   - the message of the request button (#kn-abo-anfrage, data-kn-nachricht),
//     which main.js puts into the contact form
//   - the three examples: each sets exactly its choice, box by box 80 ms
//     apart while motion is on; aria-pressed says whether the current choice
//     is that example, and pressing it again takes the choice back
//   - kn:abo { bausteine } at every change and once at the start, for the
//     windows of the 3D house (stage)
//   - only in the version with prices (preise: true): the running sum in
//     #kn-abo-summe, the base (data-kn-grund-betrag) plus data-kn-betrag of
//     every chosen box, as "12 €" in its .kn-preis__betrag. Without that
//     element (/neu/) nothing is counted.

const STAFFEL = 80;      // ms between two boxes of an example
const RUHE_AUSGABE = 160; // ms before the summary is written for screen readers

export default function abo(el, kn) {
  const kaesten = Array.from(el.querySelectorAll('.kn-abo__baustein input[type="checkbox"]'));
  const ausgabe = el.querySelector('#kn-abo-auswahl');
  const knopf = el.querySelector('#kn-abo-anfrage');
  const vorschlaege = Array.from(el.querySelectorAll('button[data-kn-auswahl]'));
  const summe = el.querySelector('#kn-abo-summe');
  const summeBetrag = summe && summe.querySelector('.kn-preis__betrag');
  if (!kaesten.length || !ausgabe) return;

  const text = {
    anfang: ausgabe.dataset.knAnfang || '',
    leer: ausgabe.dataset.knLeer || ausgabe.textContent.trim(),
    vorlage: ausgabe.dataset.knVorlage || '',
    grund: ausgabe.dataset.knGrund || '',
  };
  const auswahlVon = (knopfEl) => (knopfEl.dataset.knAuswahl || '').split(/\s+/).filter(Boolean);

  let wartend = [];
  let ausgabeZeit = 0;
  let letzteMeldung = '';

  function stoppe() {
    for (const id of wartend) window.clearTimeout(id);
    wartend = [];
  }

  function gewaehlt() {
    return kaesten.filter((k) => k.checked);
  }

  // Whole euros without decimals, otherwise two, as the template writes them.
  function euro(betrag) {
    const ganz = Number.isInteger(betrag);
    const zahl = betrag.toLocaleString('de-DE', { minimumFractionDigits: ganz ? 0 : 2, maximumFractionDigits: 2 });
    return `${zahl}\u00a0€`;
  }

  function schreibeSumme() {
    if (!summeBetrag) return;
    const grund = Number(summe.dataset.knGrundBetrag) || 0;
    // In cents, so 0,10 and 0,20 make 0,30.
    const cent = gewaehlt().reduce((s, k) => s + Math.round((Number(k.dataset.knBetrag) || 0) * 100), Math.round(grund * 100));
    summeBetrag.textContent = euro(cent / 100);
  }

  function schreibeAusgabe() {
    ausgabeZeit = 0;
    const namen = gewaehlt().map((k) => k.dataset.knName || k.value);
    ausgabe.textContent = namen.length ? `${text.anfang}, ${namen.join(', ')}.` : text.leer;
  }

  // Everything that follows the choice. The summary waits a moment, so an
  // example that sets three boxes is read out once, not three times.
  function folge({ sofort = false } = {}) {
    const wahl = gewaehlt();
    const werte = wahl.map((k) => k.value);
    const namen = wahl.map((k) => k.dataset.knName || k.value);

    schreibeSumme();
    if (knopf) knopf.dataset.knNachricht = `${text.vorlage}${[text.grund, ...namen].filter(Boolean).join(', ')}.`;

    const menge = new Set(werte);
    for (const b of vorschlaege) {
      const soll = auswahlVon(b);
      const passt = soll.length === menge.size && soll.every((w) => menge.has(w));
      b.setAttribute('aria-pressed', String(passt));
    }

    if (ausgabeZeit) window.clearTimeout(ausgabeZeit);
    if (sofort) schreibeAusgabe();
    else ausgabeZeit = window.setTimeout(schreibeAusgabe, RUHE_AUSGABE);

    const meldung = werte.join(' ');
    if (meldung !== letzteMeldung || sofort) {
      letzteMeldung = meldung;
      kn.melde('abo', { bausteine: werte });
    }
  }

  // Sets one box and tells everyone, as a click would.
  function setze(kasten, an) {
    if (kasten.checked === an) return;
    kasten.checked = an;
    kasten.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function waehle(werte) {
    stoppe();
    const soll = new Set(werte);
    const aenderungen = kaesten.filter((k) => k.checked !== soll.has(k.value));
    if (kn.ruhe() || aenderungen.length < 2) {
      for (const k of aenderungen) setze(k, soll.has(k.value));
      return;
    }
    // Off first, then on, in the order of the form: the house empties and
    // fills like someone switching it room by room.
    aenderungen.sort((a, b) => Number(soll.has(a.value)) - Number(soll.has(b.value)));
    aenderungen.forEach((k, i) => {
      wartend.push(window.setTimeout(() => setze(k, soll.has(k.value)), i * STAFFEL));
    });
  }

  el.addEventListener('change', (e) => {
    if (!kaesten.includes(e.target)) return;
    // A box changed by hand ends an example that is still being set.
    if (e.isTrusted) stoppe();
    folge();
  });

  for (const b of vorschlaege) {
    b.addEventListener('click', () => {
      const an = b.getAttribute('aria-pressed') === 'true';
      waehle(an ? [] : auswahlVon(b));
    });
  }

  // Back from the cache of the browser, the boxes may stand as they were.
  window.addEventListener('pageshow', (e) => { if (e.persisted) folge({ sofort: true }); });

  // The examples need this module; from now on they show (abo.css).
  el.setAttribute('data-kn-abo-bereit', '');
  folge({ sofort: true });
  kn.neuMessen();
}
