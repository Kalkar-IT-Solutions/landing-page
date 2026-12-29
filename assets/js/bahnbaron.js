// Bahnbaron: the page as a map of the game. The page lies on the grid of the
// game; words keep their cells free, pictures count as tunnels. A search finds
// the way of the track from top to bottom, the train drives where the reader is,
// and what stands along the line appears once the train has been there.
(function () {
  var find = function (sel, from) { return (from || document).querySelector(sel); };
  var all = function (sel, from) { return Array.prototype.slice.call((from || document).querySelectorAll(sel)); };
  var welt = find('[data-welt]'), karte = find('.karte', welt), zug = find('.zug', welt), malen = karte.getContext('2d');
  var K = JSON.parse(find('#kacheln').textContent).s, F = 48; // art pixels per cell
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

  // The chain: say what the picked building does.
  var bauten = all('.bauten button', welt);
  bauten.forEach(function (b) {
    b.addEventListener('click', function () {
      bauten.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      find('.sprech', welt).textContent = b.dataset.text;
    });
  });

  var T, C, R, links, weg, laenge, punkte, dinge, wege, gleis, hin = 0, kopf = 0, weit = 0, unten = [], blatt = new Image(), stadtBild = new Image(), stadt = null, S = { breit: 49, hoch: 14, spalte: 24, gleis: 12 };
  var inStadt = function (y) { return y >= stadt.y && y < stadt.y + S.hoch; };
  var zufall = function (x, y, n) { var v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };

  var plane = function () {
    T = parseFloat(getComputedStyle(welt).getPropertyValue('--t'));
    var o = welt.getBoundingClientRect(), W = o.width, H = o.height;
    C = Math.ceil(W / T);
    R = Math.ceil(H / T); links = (W - C * T) / 2;
    karte.width = C * F; karte.height = R * F;
    karte.style.width = C * T + 'px'; karte.style.height = R * T + 'px'; karte.style.left = links + 'px';
    welt.style.setProperty('--links', links + 'px');
    // 1 words, 2 pictures
    var frei = new Uint8Array(C * R);
    var sperre = function (e, art, rand) {
      var b = e.getBoundingClientRect();
      var x0 = Math.floor((b.left - o.left - links - rand) / T), x1 = Math.floor((b.right - o.left - links + rand - 1) / T);
      var y0 = Math.floor((b.top - o.top - rand) / T), y1 = Math.floor((b.bottom - o.top + rand - 1) / T);
      for (var y = Math.max(0, y0); y <= Math.min(R - 1, y1); y++) for (var x = Math.max(0, x0); x <= Math.min(C - 1, x1); x++) if (!frei[y * C + x] || art === 1) frei[y * C + x] = art;
    };
    all('[data-bild] .bild', welt).forEach(function (e) { sperre(e, 2, 0); });
    all('[data-frei]', welt).forEach(function (e) { sperre(e, 1, T * 0.12); });

    // The big town is one piece of the map: its own track, column S.spalte and
    // row S.gleis, is the only way through.
    var platzhalter = find('[data-stadt]', welt), pb = platzhalter.getBoundingClientRect();
    stadt = { x: C >> 1, y: Math.round((pb.top - o.top) / T) };
    for (var sy = stadt.y; sy < stadt.y + S.hoch; sy++) for (var sx = 0; sx < C; sx++) frei[sy * C + sx] = sx === stadt.x && sy <= stadt.y + S.gleis || sy === stadt.y + S.gleis && sx > stadt.x ? 0 : 3;

    // Where the line has to pass: along the lanes, else once left, once right.
    var ziele = [], zeile = function (e) { var b = e.getBoundingClientRect(); return Math.max(0, Math.min(R - 1, Math.round((b.top - o.top + b.height / 2) / T - 0.5))); };
    var spuren = all('[data-spur]', welt), erste = zeile(spuren[0]), letzte = zeile(spuren[1]);
    ziele.push([0, erste], [C - 1, erste]);
    all('.ort', welt).forEach(function (e, i) {
      var b = e.getBoundingClientRect();
      if (e.contains(platzhalter)) ziele.push([stadt.x, stadt.y], [stadt.x, stadt.y + S.gleis], [C - 1, stadt.y + S.gleis]);
      else ziele.push([i % 2 ? C - 1 : 0, Math.min(R - 1, Math.floor((b.top - o.top + b.height * 0.55) / T))]);
    });
    ziele.push([0, letzte], [C - 1, letzte]);

    // The search: short, few corners, never through words, not beside itself.
    weg = [ziele[0]]; gleis = new Int32Array(C * R).fill(-1); gleis[ziele[0][1] * C + ziele[0][0]] = 0;
    var richtung = 1;
    for (var z = 1; z < ziele.length; z++) {
      var von = weg[weg.length - 1], nach = ziele[z], N = C * R * 4, kosten = new Float64Array(N).fill(1e9), her = new Int32Array(N).fill(-1), offen = [], s0 = (von[1] * C + von[0]) * 4 + richtung, ende = -1;
      kosten[s0] = 0; offen.push([0, s0]);
      while (offen.length) {
        var best = 0; for (var i = 1; i < offen.length; i++) if (offen[i][0] < offen[best][0]) best = i;
        var jetzt = offen[best]; offen[best] = offen[offen.length - 1]; offen.pop();
        var id = jetzt[1], zelle = id >> 2, dir = id & 3, x = zelle % C, y = (zelle / C) | 0;
        if (jetzt[0] > kosten[id]) continue;
        if (x === nach[0] && y === nach[1]) { ende = id; break; }
        for (var k = 0; k < 4; k++) {
          if (k === (dir + 2) % 4) continue;
          var nx = x + DX[k], ny = y + DY[k];
          if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue;
          var n = ny * C + nx, preis = 1 + (k === dir ? 0 : 0.9);
          if (gleis[n] >= 0) preis += 400;
          if (frei[n] === 1 || frei[n] === 3) preis += 90; else if (frei[n] === 2) preis += 3;
          for (var q = 0; q < 4; q++) { var a = nx + DX[q], b = ny + DY[q]; if (a >= 0 && b >= 0 && a < C && b < R && gleis[b * C + a] >= 0 && !(a === x && b === y)) preis += 2; }
          var neu = jetzt[0] + preis, ni = n * 4 + k;
          if (neu < kosten[ni]) { kosten[ni] = neu; her[ni] = id; offen.push([neu, ni]); }
        }
      }
      if (ende < 0) continue;
      richtung = ende & 3;
      var stueck = []; for (var j = ende; j !== s0 && j >= 0; j = her[j]) stueck.push([(j >> 2) % C, ((j >> 2) / C) | 0]);
      stueck.reverse().forEach(function (c) { gleis[c[1] * C + c[0]] = weg.length; weg.push(c); });
    }
    laenge = weg.length;

    // The line in points, with the round corners of the game.
    punkte = []; unten = [];
    var mitte = function (c) { return [links + (c[0] + 0.5) * T, (c[1] + 0.5) * T]; };
    for (var w = 0; w < laenge; w++) {
      var m = mitte(weg[w]), vor = w ? mitte(weg[w - 1]) : [m[0] - T, m[1]], nachher = w < laenge - 1 ? mitte(weg[w + 1]) : [m[0] + T, m[1]];
      var A = [(m[0] + vor[0]) / 2, (m[1] + vor[1]) / 2], B = [(m[0] + nachher[0]) / 2, (m[1] + nachher[1]) / 2];
      for (var u = 0; u < 8; u++) { var f = u / 8, g = 1 - f; punkte.push([g * g * A[0] + 2 * g * f * m[0] + f * f * B[0], g * g * A[1] + 2 * g * f * m[1] + f * f * B[1]]); }
      unten.push(m[1]);
    }

    // What stands along the line. Each thing knows when the train has passed it.
    var naechste = new Int32Array(C * R).fill(-1), weite = new Uint8Array(C * R).fill(99), reihe = [];
    weg.forEach(function (c, i) { var n = c[1] * C + c[0]; naechste[n] = i; weite[n] = 0; reihe.push(n); });
    for (var h = 0; h < reihe.length; h++) { var v = reihe[h]; for (k = 0; k < 4; k++) { nx = v % C + DX[k]; ny = ((v / C) | 0) + DY[k]; if (nx >= 0 && ny >= 0 && nx < C && ny < R && weite[ny * C + nx] === 99) { weite[ny * C + nx] = weite[v] + 1; naechste[ny * C + nx] = naechste[v]; reihe.push(ny * C + nx); } } }
    var belegt = new Uint8Array(C * R), an = function (x, y) { return x < 0 || y < 0 || x >= C || y >= R ? -1 : y * C + x; };
    dinge = []; wege = {};
    for (y = 0; y < R; y++) for (x = 0; x < C; x++) {
      n = y * C + x; if (frei[n] || gleis[n] >= 0 || inStadt(y)) continue;
      var teil = naechste[n] / laenge, oben = an(x, y - 1), seite = an(x - 1, y);
      if (teil > 0.24 && (oben >= 0 && gleis[oben] >= 0 || seite >= 0 && gleis[seite] >= 0)) { wege[n] = naechste[n]; belegt[n] = 1; }
    }
    var frueh = ['field', 'field', 'orchard', 'sheepFarm', 'cowFarm', 'windTurbine', 'sawmill', 'mill', 'farm'], mittig = ['cafe', 'butcher', 'shop', 'bakery', 'postOffice', 'school', 'fair', 'newsKiosk', 'library'], spaet = ['hotel', 'supermarket', 'clinic', 'fountain', 'zoo', 'toyStore', 'pub', 'fireStation', 'fair', 'lookout'];
    for (y = 0; y < R; y++) for (x = 0; x < C; x++) {
      n = y * C + x; if (frei[n] || gleis[n] >= 0 || inStadt(y)) continue;
      teil = naechste[n] / laenge; var wann = naechste[n], d = weite[n], z1 = zufall(x, y, 1), z2 = zufall(x, y, 2), z3 = zufall(x, y, 3);
      oben = an(x, y - 1);
      if (belegt[n]) { if (wege[n] !== undefined && teil > 0.35 && z1 < teil * 0.4) dinge.push(['m' + ((z2 * 5) | 0), x + 0.25 + z3 * 0.5, y + 0.55, wann + 1, 1]); continue; }
      // Nothing tall right below the track or below words.
      var niedrig = oben >= 0 && (gleis[oben] >= 0 || frei[oben] === 1), rand = x === 0 || x === C - 1;
      var rechts = an(x + 1, y), platz = rechts >= 0 && x + 1 < C && !frei[rechts] && gleis[rechts] < 0 && !belegt[rechts] && !(an(x + 1, y - 1) >= 0 && (gleis[an(x + 1, y - 1)] >= 0 || frei[an(x + 1, y - 1)] === 1));
      if (niedrig) { if (z1 < 0.3) dinge.push(['f' + ((z2 * 4) | 0), x, y, -1]); else if (z1 < 0.36) dinge.push(['kuh', x + 0.5, y + 0.6, -1, 1]); continue; }
      if (d <= 3 && z1 < (0.2 + teil * 0.75) * (d === 1 ? 1 : 0.8)) {
        var art, liste = teil < 0.3 ? frueh : teil < 0.6 ? mittig : spaet;
        if (z2 < (teil < 0.3 ? 0.55 : 0.24)) {
          art = liste[(z3 * liste.length) | 0];
          if (K[art][2] > 60) { if (platz) belegt[rechts] = 1; else art = 'h0' + ((z3 * 3) | 0); }
        } else art = 'h' + (teil < 0.36 ? 0 : teil < 0.62 ? (z3 * 2) | 0 : 1 + ((z3 + teil * 0.4) | 0)) + ((zufall(x, y, 4) * 3) | 0);
        dinge.push([art, x, y, wann]);
        continue;
      }
      var wald = zufall(Math.floor(x / 3), Math.floor(y / 3), 7);
      if (z1 < (wald > 0.6 ? 0.62 : 0.1) + (rand ? 0.1 : 0)) dinge.push([(wald > 0.8 ? 'w' : 't') + ((z2 * 4) | 0), x, y, -1]);
      else if (z2 < 0.1) dinge.push(['f' + ((z3 * 4) | 0), x, y, -1]);
    }
    stadt.wann = []; for (y = 0; y < S.hoch; y++) for (x = 0; x < C; x++) { n = (y + stadt.y) * C + x; stadt.wann.push(Math.min(laenge - 4, naechste[n] + weite[n] * 0.6)); }
    dinge.sort(function (a, b) { return a[2] - b[2]; });
    welt.dataset.fertig = [C, R, laenge, weg.filter(function (c) { return frei[c[1] * C + c[0]] === 1; }).length].join(' ');
  };

  // One picture of the map. seit: when each piece appeared, for the short jump
  // and the dust of a building site.
  var seit = {}, bild = function (zeit) {
    var regt = false; malen.clearRect(0, 0, karte.width, karte.height);
    var stempel = function (n, x, y, hoch) { var s = K[n]; malen.drawImage(blatt, s[0], s[1], s[2], s[3], Math.round(x + s[4]), Math.round(y + s[5] + s[3] * (1 - hoch)), s[2], Math.round(s[3] * hoch)); };
    var alter = function (id, wann) { if (wann < 0) return 1; if (wann > weit) return 0; if (seit[id] === undefined) seit[id] = zeit; var a = still ? 1 : (zeit - seit[id]) / 420; if (a < 1) regt = true; return Math.min(1, a); };
    Object.keys(wege).forEach(function (n) {
      n = +n; if (wege[n] > weit) return;
      var x = n % C, y = (n / C) | 0, maske = 0;
      for (var k = 0; k < 4; k++) { var m = (y + DY[k]) * C + x + DX[k]; if (x + DX[k] >= 0 && x + DX[k] < C && wege[m] !== undefined && wege[m] <= weit) maske |= 1 << k; }
      stempel('p' + maske, x * F, y * F, 1);
    });
    stadt.wann.forEach(function (w, i) {
      if (w > weit) return;
      var x = i % C, y = (i / C) | 0, qx = x - stadt.x + S.spalte;
      if (qx >= 0 && qx < S.breit) malen.drawImage(stadtBild, qx * F, y * F, F, F, x * F, (y + stadt.y) * F, F, F);
    });
    var namen = { 5: 'r-ns', 10: 'r-ew', 3: 'r-ne', 6: 'r-se', 12: 'r-sw', 9: 'r-nw' };
    for (var i = 0; i < laenge && i <= weit + 6; i++) {
      var c = weg[i], v = weg[i - 1] || [c[0] - 1, c[1]], h = weg[i + 1] || [c[0] + 1, c[1]], bits = 0;
      [v, h].forEach(function (o) { for (var k = 0; k < 4; k++) if (o[0] === c[0] + DX[k] && o[1] === c[1] + DY[k]) bits |= 1 << k; });
      var g = still ? 1 : Math.min(1, weit + 6 - i + 0.2); if (c[0] === C - 1 && inStadt(c[1])) malen.clearRect(c[0] * F, c[1] * F, F, F);
      if (namen[bits]) { malen.globalAlpha = Math.max(0, Math.min(1, g)); stempel(namen[bits], c[0] * F, c[1] * F, 1); malen.globalAlpha = 1; }
    }
    dinge.forEach(function (d, id) {
      var a = alter(id, d[3]); if (!a) return;
      var x = d[1] * F, y = d[2] * F, s = K[d[0]], hoch = a < 1 ? Math.min(1.12, a * 1.5) - Math.max(0, a - 0.75) * 0.48 : 1;
      if (d[4]) stempel(d[0], x, y + 24, 1); else stempel(d[0], x, y, hoch);
      if (a < 1 && !d[4] && d[3] >= 0) { malen.fillStyle = 'rgba(236,224,200,' + (1 - a) * 0.9 + ')'; for (var j = 0; j < 8; j++) { var w = j * Math.PI / 4, r = 14 + a * 22; malen.fillRect(Math.round(x + s[4] + s[2] / 2 + Math.cos(w) * r - 4), Math.round(y + 38 + Math.sin(w) * r * 0.5 - 4), 8, 8); } }
    });
    return regt;
  };

  // The train: older at the top, younger and longer further down.
  var wagen = ['pass0', 'goods', 'pass1', 'bulk', 'mail', 'tank', 'pass2', 'cold', 'logs', 'pass0', 'tank'], epochen = ['Pferdebahn', 'Dampf', 'Diesel', 'Elektro', 'Schnellzug'], anzahl = [1, 3, 5, 8, 11];
  var teile = [], puffer = [];
  for (var t = 0; t <= 11; t++) teile.push(zug.appendChild(document.createElement('i')));
  var setze = function (e, n, x, y) {
    var s = K[n], k = T / F;
    e.style.cssText = 'width:' + s[2] * k + 'px;height:' + s[3] * k + 'px;background-position:' + -s[0] * k + 'px ' + -s[1] * k + 'px;background-size:' + 1024 * k + 'px;transform:translate(' + (x + s[4] * k).toFixed(1) + 'px,' + (y + s[5] * k).toFixed(1) + 'px)';
  };
  var ort = function (s) {
    var i = s * 8, a = Math.floor(i), P = punkte, n = P.length;
    if (i < 0) return [P[0][0] + i * T / 8, P[0][1], 0];
    if (a >= n - 1) return [P[n - 1][0], P[n - 1][1], 0];
    var p = P[a], q = P[a + 1], f = i - a, v = P[Math.max(0, a - 1)], w = P[Math.min(n - 1, a + 2)];
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, Math.atan2(w[1] - v[1], w[0] - v[0])];
  };
  var leute = find('[data-leute]', welt), epoche = find('[data-epoche]', welt);
  var fahre = function () {
    var ep = Math.max(0, Math.min(4, Math.floor(kopf / laenge * 5.2)));
    teile.forEach(function (e, i) {
      if (i > anzahl[ep]) { e.style.display = 'none'; return; }
      var o = ort(kopf - i * 46 / 64), a = ((Math.round(o[2] / (Math.PI / 8)) % 16) + 16) % 16;
      setze(e, (i ? wagen[i - 1] : 'lok' + ep) + '-' + a, o[0], o[1]);
    });
    epoche.textContent = epochen[ep];
    leute.textContent = Math.round(3574 * Math.pow(Math.min(1, Math.max(0, still ? kopf : weit) / (laenge * 0.8)), 1.7)).toLocaleString('de-DE');
  };
  var wohin = function () {
    var oben = welt.getBoundingClientRect().top, auge = innerHeight * 0.62 - oben, i = 0;
    if (scrollY + innerHeight > document.documentElement.scrollHeight - 80) return laenge - 3;
    while (i < laenge - 3 && unten[i] < auge) i++;
    return Math.max(i, 2.4);
  };
  var laeuft = false, zuletzt = 0, takt = function (zeit) {
    var dt = Math.min(0.05, (zeit - zuletzt) / 1000 || 0.016); zuletzt = zeit;
    hin = wohin(); var fehlt = hin - kopf, tempo = Math.max(9, Math.abs(fehlt) * 1.6);
    kopf += Math.sign(fehlt) * Math.min(Math.abs(fehlt), tempo * dt);
    var neu = kopf > weit; if (neu) weit = kopf;
    fahre();
    var regt = (neu || offen) && bild(zeit); offen = regt;
    if (Math.abs(hin - kopf) > 0.01 || regt) requestAnimationFrame(takt); else laeuft = false;
  }, offen = true;
  var los = function () { if (!laeuft) { laeuft = true; zuletzt = 0; requestAnimationFrame(takt); } };
  var neuPlanen = function () {
    var anteil = laenge ? [kopf / laenge, weit / laenge] : [0, 0];
    plane();
    if (still) { weit = laenge; kopf = wohin(); } else { kopf = anteil[0] * laenge || -1; weit = anteil[1] * laenge; }
    seit = {}; dinge.forEach(function (d, i) { if (d[3] <= weit) seit[i] = -1e6; });
    offen = true; if (still) { bild(0); fahre(); } los();
  };
  stadtBild.onload = function () { blatt.src = welt.dataset.kacheln; };
  blatt.onload = function () {
    document.fonts.ready.then(function () {
      neuPlanen();
      var warte = 0;
      new ResizeObserver(function () { clearTimeout(warte); warte = setTimeout(neuPlanen, 160); }).observe(welt);
      addEventListener('scroll', los, { passive: true });
    });
  };
  stadtBild.src = find('[data-stadt]', welt).dataset.stadt;
})();
