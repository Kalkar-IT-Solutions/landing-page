// Scene "flur" of /neu/ (layouts/_partials/neu/flur.html). The card of a
// project is "shown" while its board is on, pointed at or focused (main.js
// sends kn:zeig for every [data-kn-zeig]); the wooden sign over the same
// parcel then stands up a little and the others step back (flur.css).
//
//   data-kn-gezeigt       on the sign of the shown project
//   data-kn-feld-gezeigt  on the scene while any project is shown
//
// The stage hears the same event and lifts the field itself.

export default function flur(el, kn) {
  const schilder = new Map();
  for (const schild of el.querySelectorAll('[data-kn-feld]')) schilder.set(schild.dataset.knFeld, schild);
  if (!schilder.size) return;

  kn.hoere('zeig', ({ id, name, an }) => {
    if (id !== el.id) return;
    const schild = schilder.get(name);
    if (!schild) return;
    schild.toggleAttribute('data-kn-gezeigt', !!an);
    let eins = false;
    for (const s of schilder.values()) if (s.hasAttribute('data-kn-gezeigt')) { eins = true; break; }
    el.toggleAttribute('data-kn-feld-gezeigt', eins);
  });
}
