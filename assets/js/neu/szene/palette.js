// The colours of the scene: flat tones addressed by index (the vertex
// attribute aFarbe), and the light by time of day. Colours go through the
// shader as the sRGB values written here, so land and CSS sky meet in one
// tone at the horizon; the haze is read from the same CSS variables the
// sky uses (base.css). Every tone comes from Horizont.

import * as THREE from 'three';

const BASIS = [
  '#B4C7A2', // 0 wiese
  '#C9B892', // 1 acker (furrows in the shader)
  '#9DB98C', // 2 deich
  '#E3E3DC', // 3 weg
  '#AFC7C3', // 4 glas (water too)
  '#F1EFE6', // 5 putz
  '#BF5E43', // 6 ziegel
  '#4E5058', // 7 dach
  '#C79C63', // 8 holz
  '#B9BBAF', // 9 metall
  '#5A7A4E', // 10 laub
  '#3A3B35', // 11 tinte
  '#7F8176', // 12 traktorAlt: the paint of the old-timer, it turns willow green
  '#5A7A4E', // 13 weide
  '#D9692A', // 14 sonne
  '#C9C9C2', // 15 retro
  '#FAFAF7', // 16 papier
  '#F2B33D', // 17 kern
  '#A2452C', // 18 kompakt
  '#5A7A4E', // 19 redaktion
  '#437F18', // 20 busclear
  '#8F6400', // 21 panzergefecht
  '#1E6B66', // 22 landbote
  '#6A4A8E', // 23 gemarkung
  '#8A2E61', // 24 streuwerk
];
// 25 to 31: the ground of each parcel, its project colour mixed into the field.
const NACH = [
  '#8C6638', // 32 holzDunkel
  '#D9692A', // 33 felge: rims of the old-timer, they turn to kern
  '#5A7A4E', // 34 druck: the sign > the printer prints, cut off at uDruck
  '#1A1B18', // 35 schirm: screens; they glow in schirmLicht
  '#E4EEDC', // 36 schirmLicht
  '#6E6F69', // 37 retroDunkel
  '#F4F4EE', // 38 retroHell
  '#D5D9CC', // 39 fern: smoke, far roofs
  '#000000', // 40 aus: the open end of a light cone (added, so it adds nothing)
  '#D9A57F', // 41 haut: faces and hands of the people (leute.js)
  // 42 to 48: the town hall in the colours of the Kalkar Kompakt icon (rathaus.js).
  '#62646C', // 42 dachHell
  '#A7523C', // 43 ziegelDunkel
  '#CC6B4E', // 44 turm
  '#E08A68', // 45 turmHell
  '#6E707A', // 46 spitzeHell
  '#2E2A28', // 47 fenster
  '#D9473A', // 48 wappen
];

function mische(a, b, k) {
  return `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
}

export const FARBEN = [
  ...BASIS,
  ...BASIS.slice(18, 25).map((hex) => mische(hex, '#C9B892', 0.62)),
  ...NACH,
];

// Name to index.
export const F = {
  wiese: 0, acker: 1, deich: 2, weg: 3, glas: 4, putz: 5, ziegel: 6, dach: 7, holz: 8,
  metall: 9, laub: 10, tinte: 11, traktorAlt: 12, weide: 13, sonne: 14, retro: 15,
  papier: 16, kern: 17, kompakt: 18, redaktion: 19, busclear: 20, panzergefecht: 21,
  landbote: 22, gemarkung: 23, streuwerk: 24, boden0: 25,
  holzDunkel: 32, felge: 33, druck: 34, schirm: 35, schirmLicht: 36, retroDunkel: 37,
  retroHell: 38, fern: 39, aus: 40, haut: 41,
  dachHell: 42, ziegelDunkel: 43, turm: 44, turmHell: 45, spitzeHell: 46, fenster: 47, wappen: 48,
};

// First index of the project colours and of the parcel grounds.
export const PROJEKT0 = 18;
export const BODEN0 = 25;
export const ANZAHL = FARBEN.length;

// Light by time of day: tag, factor on every colour, shadow colour, share
// of the shadow, name of the haze variable and its fallback.
const ZEITEN = [
  [0.00, [1.00, 0.95, 0.88], '#5C5E57', 0.26, 'morgen', '#F6E3CF'],
  [0.30, [1.00, 1.00, 1.00], '#5C5E57', 0.18, 'mittag', '#EEF1EC'],
  [0.55, [1.00, 0.98, 0.93], '#5C5E57', 0.22, 'nachmittag', '#F1EEE4'],
  [0.80, [1.00, 0.86, 0.70], '#3A3B35', 0.34, 'abend', '#F3C9A0'],
];
const NACHT = [[0.24, 0.26, 0.30], '#0C0D0B', 0.42, 'nacht', '#1A1B18'];

// In the dark mode of the page (css/neu/dunkel.css) the land never gets
// more light than at dusk: the night share starts here instead of at 0.
const DAEMMERUNG = 0.45;

const klemme = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

function liesDunst(name, ersatz) {
  let wert = '';
  if (typeof document !== 'undefined' && typeof getComputedStyle === 'function') {
    wert = getComputedStyle(document.documentElement).getPropertyValue(`--kn-dunst-${name}`).trim();
  }
  return new THREE.Color(/^#[0-9a-f]{6}$/i.test(wert) ? wert : ersatz);
}

// Builds the palette once: the colours as THREE.Color, and the function
// that mixes the light for a time of day.
export function bauePalette() {
  const farben = FARBEN.map((hex) => new THREE.Color(hex));
  const tag = ZEITEN.map((z) => ({
    t: z[0],
    licht: new THREE.Vector3(...z[1]),
    schatten: new THREE.Color(z[2]),
    anteil: z[3],
    dunst: liesDunst(z[4], z[5]),
  }));
  const nacht = {
    licht: new THREE.Vector3(...NACHT[0]),
    schatten: new THREE.Color(NACHT[1]),
    anteil: NACHT[2],
    dunst: liesDunst(NACHT[3], NACHT[4]),
  };

  // The scheme may change while the page is open: then the haze is read
  // again (dunkel.css sets other tones), the next frame takes it.
  const schema = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
  let dunkel = !!(schema && schema.matches);
  if (schema && schema.addEventListener) {
    schema.addEventListener('change', () => {
      dunkel = schema.matches;
      ZEITEN.forEach((z, i) => { tag[i].dunst = liesDunst(z[4], z[5]); });
      nacht.dunst = liesDunst(NACHT[3], NACHT[4]);
    });
  }

  // Writes licht, schatten, anteil, dunst and sonne for the time of day
  // `t` (0 to 1) and the night share `n` (0 to 1) into the uniforms.
  function licht(t, n, uniforms) {
    const zeit = klemme(t, 0, tag[tag.length - 1].t);
    let i = 0;
    while (i < tag.length - 2 && zeit > tag[i + 1].t) i += 1;
    const a = tag[i];
    const b = tag[i + 1];
    const k = klemme((zeit - a.t) / (b.t - a.t));
    const nn = dunkel ? Math.max(DAEMMERUNG, klemme(n)) : klemme(n);
    const anteil = a.anteil + (b.anteil - a.anteil) * k;
    uniforms.uLicht.value.lerpVectors(a.licht, b.licht, k).lerp(nacht.licht, nn);
    uniforms.uSchatten.value.lerpColors(a.schatten, b.schatten, k).lerp(nacht.schatten, nn);
    uniforms.uSchattenAnteil.value = anteil + (nacht.anteil - anteil) * nn;
    uniforms.uDunst.value.lerpColors(a.dunst, b.dunst, k).lerp(nacht.dunst, nn);
    uniforms.uNacht.value = nn;
    // In the morning the left sides are lit, in the evening the right ones.
    const s = klemme(t / 0.9);
    uniforms.uSonne.value.set(-Math.cos(Math.PI * s), 0.2 + 0.6 * Math.sin(Math.PI * s), 0.45).normalize();
  }

  return { F, farben, licht, projekt0: PROJEKT0 };
}
