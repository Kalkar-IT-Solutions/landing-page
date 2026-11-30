// The field of the projects: seven parcels behind the dyke, each in its
// project colour, with light balks between them; on each, blades as high
// as the project is ripe (runs 2.4 m, preview 1.3 m, in work 0.5 m), and
// at its front a post for its field sign (the sign itself is HTML). The
// ripeness is read from the page ([data-kn-zeig][data-kn-reife] in #flur),
// the plan knows it too. The post stands at the rear edge and reaches up
// to the HTML sign (anchor feld-<name> in plan.js), so each parcel has one
// sign. The parcel pointed at rises by 0.4 m (uHebe in the material, blades
// and ground alike; the gate's tiles in the same colours glow and do not).

import { FLUR } from 'kn/szene/plan';
import { F, PROJEKT0, BODEN0 } from 'kn/szene/palette';
import { Sammler, zufall } from 'kn/szene/geo';

// The ripeness of each project: from the page, or from the plan.
function reifen() {
  const r = { ...FLUR.reife };
  if (typeof document === 'undefined') return r;
  for (const el of document.querySelectorAll('#flur [data-kn-zeig][data-kn-reife]')) {
    const name = el.getAttribute('data-kn-zeig');
    const wert = el.getAttribute('data-kn-reife');
    if (name in r && wert in FLUR.wuchs) r[name] = wert;
  }
  return r;
}

// One tuft: three thin blades of 1 m, in the colour `farbe`.
function buschel(farbe) {
  const s = new Sammler();
  const blatt = [[-0.07, 0, 0.02, 0.06, 1, -0.02], [0.05, 0, -0.05, 0.16, 0.86, 0.03], [-0.02, 0, 0.06, -0.15, 0.78, 0.05]];
  for (const [x0, z0, dz, kx, h, dz2] of blatt) {
    s.dreieck([x0 - 0.045, 0, z0 + dz], [x0 + 0.045, 0, z0 + dz], [x0 + kx, h, z0 + dz2], farbe);
  }
  return s.baue();
}

// Builds ground, balks and posts into welt.statisch and the blades as one
// InstancedMesh per parcel. Returns { reife, netze }.
export function baueFlur(welt) {
  const { THREE } = welt;
  const s = welt.statisch;
  const r = reifen();
  const { x0, breite, z0, z1, rain } = FLUR;
  const netze = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const achse = new THREE.Vector3(0, 1, 0);
  const pos = new THREE.Vector3();
  const skala = new THREE.Vector3();
  FLUR.schluessel.forEach((name, i) => {
    const xa = x0 + i * breite;
    const xb = xa + breite;
    // Ground in the project colour, the balk to the next parcel.
    s.viereck([xa + rain / 2, 0.04, z1], [xa + rain / 2, 0.04, z0], [xb - rain / 2, 0.04, z0], [xb - rain / 2, 0.04, z1], BODEN0 + i);
    s.viereck([xb - rain / 2, 0.035, z1], [xb - rain / 2, 0.035, z0], [xb + rain / 2, 0.035, z0], [xb + rain / 2, 0.035, z1], F.weg);
    // The post of the field sign at its rear edge, up to the sign.
    s.quader(xa + breite / 2, 0, z1 - 0.6, 0.12, 3.0, 0.12, F.holzDunkel);
    // Blades.
    const wuchs = FLUR.wuchs[r[name]] || FLUR.wuchs.arbeit;
    const wuerfel = zufall(4711 + i * 97);
    const reihen = Math.round((z0 - z1) / 0.85);
    const spalten = Math.round((breite - rain) / 0.62);
    const anzahl = reihen * spalten;
    const netz = new THREE.InstancedMesh(buschel(PROJEKT0 + i), welt.material.flaeche, anzahl);
    let n = 0;
    // Every other row first: the economy level keeps the first share.
    const folge = [];
    for (let a = 0; a < reihen; a += 2) folge.push(a);
    for (let a = 1; a < reihen; a += 2) folge.push(a);
    for (const a of folge) {
      for (let b = 0; b < spalten; b += 1) {
        const x = xa + rain / 2 + (b + 0.5 + (wuerfel() - 0.5) * 0.5) * ((breite - rain) / spalten);
        const z = z1 + (a + 0.5 + (wuerfel() - 0.5) * 0.4) * ((z0 - z1) / reihen);
        const h = wuchs * (0.8 + wuerfel() * 0.35);
        q.setFromAxisAngle(achse, wuerfel() * Math.PI);
        m.compose(pos.set(x, 0.04, z), q, skala.set(1.2 + wuerfel() * 0.4, h, 1.2));
        netz.setMatrixAt(n, m);
        n += 1;
      }
    }
    netz.instanceMatrix.needsUpdate = true;
    netz.frustumCulled = false;
    netz.name = `flur-${name}`;
    welt.szene.add(netz);
    netze.push(netz);
  });
  welt.beimSparen(() => { for (const netz of netze) netz.count = Math.ceil(netz.count * 0.55); });
  return { reife: r, netze };
}
