// Geometry of the scene, made in code. A Sammler collects triangles with
// the attributes the material wants (position, flat normal, aFarbe, aGlut,
// aTeil) and turns them into one BufferGeometry: everything that does not
// move by itself goes into one of them and costs one draw call; what grows
// or turns does so as a part (material.js).
//
// Points are arrays [x, y, z]. A face is seen from the side from which its
// points run counter-clockwise; the material draws both sides, so a wrong
// turn only swaps its light and shadow tone.

import * as THREE from 'three';

const m4 = new THREE.Matrix4();
const q4 = new THREE.Quaternion();
const e3 = new THREE.Euler();
const v3 = new THREE.Vector3();
const s3 = new THREE.Vector3();

// A matrix from a position, a turn (radians about x, y, z) and a scale.
export function lage(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  e3.set(rx, ry, rz, 'XYZ');
  q4.setFromEuler(e3);
  return new THREE.Matrix4().compose(v3.set(x, y, z), q4, s3.set(sx, sy, sz));
}

export class Sammler {
  constructor() {
    this.ort = [];
    this.normal = [];
    this.farbe = [];
    this.glut = [];
    this.teile = [];
    this.teil = 0;      // part of everything added from now on (0: none)
  }

  // Number of triangles collected so far.
  get dreiecke() {
    return this.ort.length / 9;
  }

  // Adds what fn(this) adds as part `i`.
  alsTeil(i, fn) {
    const vorher = this.teil;
    this.teil = i;
    try { fn(this); } finally { this.teil = vorher; }
    return this;
  }

  dreieck(a, b, c, farbe, glut = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    this.ort.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    this.normal.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    this.farbe.push(farbe, farbe, farbe);
    this.glut.push(glut, glut, glut);
    this.teile.push(this.teil, this.teil, this.teil);
    return this;
  }

  // A triangle whose corners have colours of their own (light that fades,
  // in the additive material).
  dreieckFarben(a, b, c, fa, fb, fc, glut = 0) {
    this.dreieck(a, b, c, fa, glut);
    const n = this.farbe.length;
    this.farbe[n - 2] = fb;
    this.farbe[n - 1] = fc;
    return this;
  }

  // A cone of light from `spitze` along `richtung` (a unit vector), `laenge`
  // long, `radius` wide at its end: bright at the tip (farbe), fading to
  // nothing (aus) at its end. n sides, open.
  lichtkegel(spitze, richtung, laenge, radius, n, farbe, aus, glut) {
    const d = new THREE.Vector3(...richtung).normalize();
    const hilf = Math.abs(d.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = new THREE.Vector3().crossVectors(d, hilf).normalize();
    const w = new THREE.Vector3().crossVectors(d, u).normalize();
    const ende = new THREE.Vector3(...spitze).addScaledVector(d, laenge);
    const rand = [];
    for (let k = 0; k <= n; k += 1) {
      const a = (k / n) * Math.PI * 2;
      rand.push(ende.clone().addScaledVector(u, Math.cos(a) * radius).addScaledVector(w, Math.sin(a) * radius).toArray());
    }
    for (let k = 0; k < n; k += 1) this.dreieckFarben(spitze, rand[k], rand[k + 1], farbe, aus, aus, glut);
    return this;
  }

  // A flat face of four points, in order around it.
  viereck(a, b, c, d, farbe, glut = 0) {
    return this.dreieck(a, b, c, farbe, glut).dreieck(a, c, d, farbe, glut);
  }

  // A box standing on (x, y, z), the middle of its foot: b wide (x), h high
  // (y), t deep (z). `deckel` is the colour of its top, if it differs;
  // `vorn` the colour of the face towards the camera (+z).
  quader(x, y, z, b, h, t, farbe, glut = 0, deckel = farbe, vorn = farbe, glutVorn = glut) {
    const x0 = x - b / 2, x1 = x + b / 2, y1 = y + h, z0 = z - t / 2, z1 = z + t / 2;
    this.viereck([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], vorn, glutVorn); // front (+z)
    this.viereck([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], farbe, glut);   // back (-z)
    this.viereck([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], farbe, glut);   // left (-x)
    this.viereck([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], farbe, glut);   // right (+x)
    this.viereck([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], deckel, glut); // top
    return this;
  }

  // A flat rectangle in the plane z (facing +z): x0..x1, y0..y1.
  tafel(x0, y0, x1, y1, z, farbe, glut = 0) {
    return this.viereck([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], farbe, glut);
  }

  // A thin bar from a to b, `d` thick (a long box, its ends square).
  stab(a, b, d, farbe, glut = 0) {
    const dir = v3.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const l = dir.length();
    if (l < 1e-6) return this;
    const g = new THREE.BoxGeometry(d, l, d);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(1, 1, 1),
    );
    this.nimm(g, m, farbe, glut);
    g.dispose();
    return this;
  }

  // A house body with a gable roof, the ridge along x: b wide, t deep,
  // wall height h, ridge height f above the walls, eaves `ue` over the walls.
  satteldach(x, y, z, b, t, h, f, wand, dach, ue = 0.4) {
    this.quader(x, y, z, b, h, t, wand);
    const x0 = x - b / 2 - ue, x1 = x + b / 2 + ue;
    const z0 = z - t / 2 - ue, z1 = z + t / 2 + ue;
    const ya = y + h - ue * (f / (t / 2)), yf = y + h + f;
    // Gables.
    this.dreieck([x - b / 2, y + h, z + t / 2], [x - b / 2, y + h, z - t / 2], [x - b / 2, yf, z], wand);
    this.dreieck([x + b / 2, y + h, z - t / 2], [x + b / 2, y + h, z + t / 2], [x + b / 2, yf, z], wand);
    // Roof faces.
    this.viereck([x0, ya, z1], [x1, ya, z1], [x1, yf, z], [x0, yf, z], dach);
    this.viereck([x1, ya, z0], [x0, ya, z0], [x0, yf, z], [x1, yf, z], dach);
    return this;
  }

  // Takes any three.js geometry (a cylinder, a cone, an extrusion), moved by
  // `matrix`, in one colour. Normals are made flat, one per face.
  nimm(geometrie, matrix = null, farbe = 0, glut = 0) {
    const g = geometrie.index ? geometrie.toNonIndexed() : geometrie;
    const p = g.getAttribute('position');
    const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    for (let i = 0; i + 2 < p.count; i += 3) {
      for (let k = 0; k < 3; k += 1) {
        v[k].fromBufferAttribute(p, i + k);
        if (matrix) v[k].applyMatrix4(matrix);
      }
      this.dreieck(v[0].toArray(), v[1].toArray(), v[2].toArray(), farbe, glut);
    }
    if (g !== geometrie) g.dispose();
    return this;
  }

  // A cylinder standing on (x, y, z): radius r (or [unten, oben]), height h,
  // n sides. `achse` 'y' (standing), 'z' (a wheel, facing the camera) or 'x'.
  zylinder(x, y, z, r, h, n, farbe, glut = 0, achse = 'y') {
    const [ru, ro] = Array.isArray(r) ? r : [r, r];
    const g = new THREE.CylinderGeometry(ro, ru, h, n, 1, false);
    let m;
    if (achse === 'z') m = lage(x, y, z, Math.PI / 2, 0, 0);
    else if (achse === 'x') m = lage(x, y, z, 0, 0, Math.PI / 2);
    else m = lage(x, y + h / 2, z);
    this.nimm(g, m, farbe, glut);
    g.dispose();
    return this;
  }

  // Flat outlines (a silhouette from silhouetten.js) in the plane z, scaled
  // by `s` metres per unit, standing on (x, y). With `tiefe` they are
  // extruded towards -z; without, they are one flat face each.
  umriss(umrisse, x, y, z, s, farbe, tiefe = 0, glut = 0, spiegeln = false) {
    const m = new THREE.Matrix4().makeTranslation(x, y, z)
      .multiply(new THREE.Matrix4().makeScale(spiegeln ? -s : s, s, 1));
    for (const punkte of umrisse) {
      if (punkte.length < 3) continue;
      const form = new THREE.Shape(punkte.map(([a, b]) => new THREE.Vector2(a, b)));
      const g = tiefe > 0
        ? new THREE.ExtrudeGeometry(form, { depth: tiefe, bevelEnabled: false, curveSegments: 1 })
        : new THREE.ShapeGeometry(form, 1);
      if (tiefe > 0) g.translate(0, 0, -tiefe);
      this.nimm(g, m, farbe, glut);
      g.dispose();
    }
    return this;
  }

  // The collected triangles as one geometry.
  baue() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.ort, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.normal, 3));
    g.setAttribute('aFarbe', new THREE.Float32BufferAttribute(this.farbe, 1));
    g.setAttribute('aGlut', new THREE.Float32BufferAttribute(this.glut, 1));
    g.setAttribute('aTeil', new THREE.Float32BufferAttribute(this.teile, 1));
    g.computeBoundingSphere();
    return g;
  }
}

// A fixed pseudo-random sequence (mulberry32): the same land on every visit.
export function zufall(start) {
  let a = start >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The curve of everything that snaps into place (--ease-settle), over a
// progress from 0 to 1 instead of over time.
export function setzen(t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  return 1 - Math.pow(1 - k, 4);
}

// Progress of `wert` through the interval [von, bis], clamped to 0 to 1.
export function anteil(wert, von, bis) {
  const k = (wert - von) / (bis - von);
  return k < 0 ? 0 : k > 1 ? 1 : k;
}

// Smooth step over [von, bis].
export function sanft(wert, von, bis) {
  const k = anteil(wert, von, bis);
  return k * k * (3 - 2 * k);
}
