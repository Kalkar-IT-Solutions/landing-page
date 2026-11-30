// The materials of the scene. One shader for every surface (three.js
// compiles a second variant of it for InstancedMesh), one additive shader
// for light cones: two programs, whatever the number of materials. No
// lights, no textures, no shadows, no post-processing.
//
// Attributes per vertex: position, normal (flat, one per face), aFarbe
// (index into the palette), aGlut (light, see below) and aTeil (the part a
// vertex belongs to, 0 for none).
//
// A surface has two tones: the palette colour times the light on the side
// that faces the sun, mixed with the shadow colour on the other. Far land
// fades into the haze, which is the tone of the CSS sky at the horizon.
// Colours pass through as they are written (sRGB in, sRGB out).
//
// Light (aGlut):
//   0           none
//   0 to 1      a window: it comes on with the night, early for 1, late
//               for small values, so the windows of a village light up
//               one after the other
//   2 + g       glow group g (0 to 23), set by name with setzeGruppe():
//               flood lights, rooms of the house, screens, head lights;
//               it glows in warm lamp light (screens in their light)
//   40 + g      the same group, but the face glows in its own colour (the
//               tiles of a screen, a display)
//
// Parts (aTeil): a part grows, turns or moves without a draw call of its
// own. Each has a pivot, a scale per axis, a turn about z and a shift:
//   p' = pivot + shift + Rz(turn) * (scale * (p - pivot))
// The world and the tractor have their own parts (two materials over one
// program); teil() hands out an index, setzeTeil() moves it.

import * as THREE from 'three';
import { ANZAHL, F } from 'kn/szene/palette';

export const TEILE = 32;
export const GRUPPEN = 24;

const KOPF = /* glsl */`
attribute float aFarbe;
attribute float aGlut;
attribute float aTeil;
uniform vec3 uPalette[${ANZAHL}];
uniform vec4 uTeilA[${TEILE}];
uniform vec4 uTeilB[${TEILE}];
uniform vec4 uTeilC[${TEILE}];
uniform vec4 uGruppe[${GRUPPEN / 4}];
uniform float uNacht;
float gruppe(int g) {
  vec4 v = uGruppe[g / 4];
  int k = g - (g / 4) * 4;
  return k == 0 ? v.x : k == 1 ? v.y : k == 2 ? v.z : v.w;
}
float glut(float g) {
  if (g > 39.5) return gruppe(int(g - 39.5));
  if (g > 1.5) return gruppe(int(g - 1.5));
  if (g > 0.0) return clamp((uNacht - (1.0 - g)) * 4.0, 0.0, 1.0);
  return 0.0;
}
// Moves a point and its normal by its part.
void teil(inout vec3 p, inout vec3 n, out float lokal) {
  lokal = p.x;
  int i = int(aTeil + 0.5);
  if (i <= 0) return;
  vec4 a = uTeilA[i];
  vec4 b = uTeilB[i];
  vec3 q = (p - a.xyz) * b.xyz;
  float c = cos(a.w);
  float s = sin(a.w);
  p = a.xyz + vec3(c * q.x - s * q.y, s * q.x + c * q.y, q.z) + uTeilC[i].xyz;
  vec3 m = n / max(b.xyz, vec3(0.0001));
  n = vec3(c * m.x - s * m.y, s * m.x + c * m.y, m.z);
  if (b.w > 0.5) lokal = a.x;
}
`;

const FLAECHE_V = /* glsl */`${KOPF}
uniform vec3 uSonne;
uniform float uHebe;
uniform float uWind;
varying vec3 vBasis;
varying vec3 vNeu;
varying float vLackbar;
varying float vLokal;
varying vec3 vWelt;
varying float vSeite;
varying float vGlut;
varying vec3 vGlutFarbe;
varying float vArt;
varying float vProjekt;
void main() {
  vec3 p = position;
  vec3 n = normal;
  float lokal;
  teil(p, n, lokal);
  vec4 ort = vec4(p, 1.0);
  #ifdef USE_INSTANCING
    ort = instanceMatrix * ort;
    n = mat3(instanceMatrix) * n;
    // Blades and willows lean with the wind, the more the higher they reach.
    float hoch = max(ort.y - instanceMatrix[3].y - 0.3, 0.0);
    ort.x += uWind * hoch * sqrt(hoch) * 0.07;
  #endif
  ort = modelMatrix * ort;
  n = normalize(mat3(modelMatrix) * n);
  int fi = int(aFarbe + 0.5);
  // Parcels and blades of the field; faces that glow in the same colours
  // (the tiles on the phone gate) are no parcel.
  float projekt = aGlut > 0.0 ? -1.0 : (fi >= 18 && fi <= 24) ? float(fi - 18) : ((fi >= 25 && fi <= 31) ? float(fi - 25) : -1.0);
  // The parcel of the project that is pointed at rises by 0.4 m.
  if (uHebe > -0.5 && projekt > -0.5 && abs(projekt - uHebe) < 0.5) ort.y += 0.4;
  vBasis = uPalette[fi];
  vLackbar = (fi == ${F.traktorAlt} || fi == ${F.felge}) ? 1.0 : 0.0;
  vNeu = uPalette[fi == ${F.felge} ? ${F.kern} : ${F.weide}];
  vLokal = lokal;
  vWelt = ort.xyz;
  vSeite = dot(n, uSonne);
  vGlut = glut(aGlut);
  vGlutFarbe = aGlut > 39.5 ? vBasis : (fi == ${F.schirm} ? uPalette[${F.schirmLicht}] : vec3(0.949, 0.702, 0.239));
  vArt = aFarbe;
  vProjekt = projekt;
  gl_Position = projectionMatrix * viewMatrix * ort;
}
`;

const FLAECHE_F = /* glsl */`
uniform vec3 uLicht;
uniform vec3 uSchatten;
uniform float uSchattenAnteil;
uniform vec3 uDunst;
uniform float uHebe;
uniform float uLack;
uniform float uDruck;
varying vec3 vBasis;
varying vec3 vNeu;
varying float vLackbar;
varying float vLokal;
varying vec3 vWelt;
varying float vSeite;
varying float vGlut;
varying vec3 vGlutFarbe;
varying float vArt;
varying float vProjekt;
void main() {
  // What the printer prints exists only up to the layer it has reached.
  if (abs(vArt - ${F.druck}.0) < 0.5 && vWelt.y > uDruck) discard;
  // The new paint runs over the tractor from the back to the front.
  vec3 basis = (vLackbar > 0.5 && vLokal < uLack) ? vNeu : vBasis;
  vec3 hell = basis * uLicht;
  vec3 dunkel = mix(hell, uSchatten, uSchattenAnteil);
  // Faces are drawn from both sides; seen from behind, the side turns.
  float seite = gl_FrontFacing ? vSeite : -vSeite;
  vec3 farbe = seite > 0.0 ? hell : dunkel;
  float weit = distance(vWelt, cameraPosition);
  // Ploughed land (index 1): furrows as stripes across x, near the camera only.
  if (abs(vArt - 1.0) < 0.5 && weit < 90.0) {
    float s = vWelt.x * 0.8;
    float w = fwidth(s);
    float streifen = smoothstep(0.5 - w, 0.5 + w, abs(fract(s) - 0.5) * 2.0);
    float nah = (1.0 - smoothstep(55.0, 90.0, weit)) * clamp(1.0 - w * 2.0, 0.0, 1.0);
    farbe = mix(farbe, mix(farbe, uSchatten, 0.14), streifen * nah);
  }
  // While one parcel is pointed at, the other six step back.
  if (uHebe > -0.5 && vProjekt > -0.5 && abs(vProjekt - uHebe) > 0.5) farbe = mix(farbe, uDunst, 0.35);
  farbe = mix(farbe, uDunst, clamp((weit - 70.0) / 300.0, 0.0, 0.82));
  // Far land goes all the way into the haze before the hem ends, so no
  // hard edge stays below the horizon; the silhouettes at 230 to 270 m
  // keep their 18 %.
  farbe = mix(farbe, uDunst, smoothstep(320.0, 700.0, weit));
  // Glow is not dimmed by the haze.
  farbe = mix(farbe, vGlutFarbe, clamp(vGlut, 0.0, 1.0));
  gl_FragColor = vec4(farbe, 1.0);
}
`;

const GLIMMEN_V = /* glsl */`${KOPF}
varying vec3 vFarbe;
void main() {
  vec3 p = position;
  vec3 n = normal;
  float lokal;
  teil(p, n, lokal);
  vFarbe = uPalette[int(aFarbe + 0.5)] * glut(aGlut);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const GLIMMEN_F = /* glsl */`
uniform float uStaerke;
varying vec3 vFarbe;
void main() {
  // Premultiplied alpha (the canvas has alpha): the light adds to the
  // alpha too, so no pixel has more colour than coverage where the canvas
  // is transparent (above the 3D horizon).
  vec3 c = vFarbe * uStaerke;
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
}
`;

function teilUniforms() {
  const a = [];
  const b = [];
  const c = [];
  for (let i = 0; i < TEILE; i += 1) {
    a.push(new THREE.Vector4(0, 0, 0, 0));
    b.push(new THREE.Vector4(1, 1, 1, 0));
    c.push(new THREE.Vector4(0, 0, 0, 0));
  }
  return { uTeilA: { value: a }, uTeilB: { value: b }, uTeilC: { value: c } };
}

// A set of parts over the three uniform arrays.
function teilSatz(u) {
  let frei = 1;
  return {
    // A new part with its pivot; `malen` true: the new paint takes the
    // pivot's x for every point of it (wheels, so a rim changes as a whole).
    teil(pivot = [0, 0, 0], malen = false) {
      if (frei >= TEILE) throw new Error('kn buehne: no part left');
      const i = frei;
      frei += 1;
      u.uTeilA.value[i].set(pivot[0], pivot[1], pivot[2], 0);
      u.uTeilB.value[i].set(1, 1, 1, malen ? 1 : 0);
      return i;
    },
    // s: scale (a number or [x, y, z]), r: turn about z in radians,
    // o: shift [x, y, z].
    setzeTeil(i, s = 1, r = 0, o = null) {
      if (!i) return;
      const b = u.uTeilB.value[i];
      if (typeof s === 'number') b.set(s, s, s, b.w); else b.set(s[0], s[1], s[2], b.w);
      u.uTeilA.value[i].w = r;
      if (o) u.uTeilC.value[i].set(o[0], o[1], o[2], 0); else u.uTeilC.value[i].set(0, 0, 0, 0);
    },
    get anzahl() { return frei - 1; },
  };
}

// Builds the materials over one set of uniforms. `palette` comes from
// bauePalette(); palette.licht(tag, nacht, uniforms) fills the light.
export function baueMaterial(palette) {
  const gruppen = [];
  for (let i = 0; i < GRUPPEN / 4; i += 1) gruppen.push(new THREE.Vector4(0, 0, 0, 0));
  const uniforms = {
    uPalette: { value: palette.farben },
    uLicht: { value: new THREE.Vector3(1, 1, 1) },
    uSchatten: { value: new THREE.Color('#5C5E57') },
    uSchattenAnteil: { value: 0.26 },
    uSonne: { value: new THREE.Vector3(-0.9, 0.2, 0.4).normalize() },
    uDunst: { value: new THREE.Color('#F6E3CF') },
    uNacht: { value: 0 },
    uHebe: { value: -1 },
    uWind: { value: 0 },
    uGruppe: { value: gruppen },
    uLack: { value: -1000 },
    uDruck: { value: 1000 },
    ...teilUniforms(),
  };
  const weltTeile = teilSatz(uniforms);

  // The tractor: the same program with its own parts and its paint edge.
  const traktorUniforms = { ...uniforms, ...teilUniforms(), uLack: { value: -1000 } };
  const traktorTeile = teilSatz(traktorUniforms);

  const art = (u, name) => new THREE.ShaderMaterial({
    name,
    uniforms: u,
    vertexShader: FLAECHE_V,
    fragmentShader: FLAECHE_F,
    side: THREE.DoubleSide,
  });
  // Every opaque surface of the world, static or moving, Mesh or InstancedMesh.
  const flaeche = art(uniforms, 'kn-flaeche');
  const traktor = art(traktorUniforms, 'kn-traktor');

  // Light that adds itself to what lies behind: aFarbe is its colour,
  // aGlut its strength (a group, or the night), uStaerke the strength of all.
  const glimmU = {
    uPalette: uniforms.uPalette, uGruppe: uniforms.uGruppe, uNacht: uniforms.uNacht,
    uStaerke: { value: 1 }, ...teilUniforms(),
  };
  const glimmen = new THREE.ShaderMaterial({
    name: 'kn-glimmen',
    uniforms: glimmU,
    vertexShader: GLIMMEN_V,
    fragmentShader: GLIMMEN_F,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    premultipliedAlpha: true,
  });

  // Glow groups by name; the index is what aGlut carries (2 + index, or
  // 40 + index for faces that glow in their own colour).
  const namen = new Map();
  function gruppe(name, eigen = false) {
    if (!namen.has(name)) {
      if (namen.size >= GRUPPEN) throw new Error('kn buehne: no glow group left');
      namen.set(name, namen.size);
    }
    return (eigen ? 40 : 2) + namen.get(name);
  }
  function setzeGruppe(name, wert) {
    if (!namen.has(name)) return;
    const i = namen.get(name);
    const v = gruppen[i >> 2];
    const w = wert < 0 ? 0 : wert > 1 ? 1 : wert;
    if ((i & 3) === 0) v.x = w; else if ((i & 3) === 1) v.y = w; else if ((i & 3) === 2) v.z = w; else v.w = w;
  }

  function entsorge() {
    flaeche.dispose();
    traktor.dispose();
    glimmen.dispose();
  }

  return {
    uniforms, traktorUniforms, flaeche, traktor, glimmen,
    welt: weltTeile, traktorTeile, gruppe, setzeGruppe, entsorge,
  };
}
