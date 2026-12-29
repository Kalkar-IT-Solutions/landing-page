/* What comes off the printer: the town hall of Kalkar. A model is a function of the height that gives the
   outlines of that layer; the layers are stacked from the plate up, which is
   how the printer does it and why nothing needs sorting by hand. Three threads
   feed the head, one for each colour: brick, slate and the warm light of the
   windows; assets/js/faden.js leads them there. */
(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* An outline is a list of [x, z, part] with its own colour in .part; the part of
     a corner stands for the wall from there to the next. z points to the viewer. */
  var BRICK = 0, SLATE = 1, LIGHT = 2, REVEAL = 3;
  function of(part, outline) { outline.part = part; return outline; }
  function box(x0, x1, z0, z1) { return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }
  /* A box with recesses in its front wall: [from, to] along x, right to left. */
  function front(x0, x1, z0, z1, gaps, deep) {
    var o = [[x0, z0], [x1, z0], [x1, z1]];
    gaps.slice().sort(function (a, b) { return b[1] - a[1]; }).forEach(function (g) {
      o.push([g[1], z1, REVEAL], [g[1], z1 - deep, LIGHT], [g[0], z1 - deep, REVEAL], [g[0], z1]);
    });
    o.push([x0, z1]);
    return o;
  }
  function between(y, a, b) { return y >= a && y < b; }
  function crown(list, y, from, to, x0, x1, z0, z1, n) {
    if (!between(y, from, to)) return;
    var w = (x1 - x0) / (2 * n - 1), i;
    for (i = 0; i < n; i++) {
      list.push(box(x0 + 2 * i * w, x0 + (2 * i + 1) * w, z1 - 1.8, z1));
      list.push(box(x0 + 2 * i * w, x0 + (2 * i + 1) * w, z0, z0 + 1.8));
    }
  }
  var columns = [-19.5, -14.1, -8.7, 8.7, 14.1, 19.5];
  function hall(y) {
    var l = [], gaps = [], t, w;
    if (between(y, 4.1, 7.7) || between(y, 12.2, 18.2) || between(y, 21.7, 27.7)) gaps = columns.map(function (x) { return [x - 1.4, x + 1.4]; });
    if (y < 32) l.push(front(-29, 29, -13, 13, gaps, 1.6));
    crown(l, y, 32, 34.8, -21, 21, -13, 13, 8);
    if (between(y, 32, 51.7)) { t = (y - 32) / 19.7; l.push(of(SLATE, box(-25 + 15 * t, 25 - 15 * t, -10.5 * (1 - t), 10.5 * (1 - t)))); }
    [-31, 21.4].forEach(function (x) {
      [[-15, -6], [6.5, 15.5]].forEach(function (z) {
        if (y < 36.7) l.push(box(x, x + 9.6, z[0], z[1]));
        crown(l, y, 36.7, 39.2, x, x + 9.6, z[0], z[1], 3);
      });
    });
    if (y < 42.1) {
      gaps = [];
      if (y < 5) gaps = [[-2, 2]]; else if (y < 7) { w = Math.sqrt(4 - (y - 5) * (y - 5)); gaps = [[-w, w]]; }
      if (Math.abs(y - 37.2) < 2.6) { w = Math.sqrt(6.76 - (y - 37.2) * (y - 37.2)); gaps = [[-w, w]]; }
      if (between(y, 14, 20) || between(y, 24, 30)) gaps = [[-1.2, 1.2]];
      l.push(front(-5.6, 5.6, 7, 18.2, gaps, 1.2));
    }
    if (between(y, 42.1, 45.5)) l.push(box(-6.8, 6.8, 5.8, 19.4));
    if (between(y, 45.5, 64)) { t = 5.8 * (1 - (y - 45.5) / 18.5); l.push(of(SLATE, box(-t, t, 12.6 - t, 12.6 + t))); }
    return l;
  }
  var COLOURS = [[186, 82, 54], [78, 96, 110], [240, 178, 74], [112, 46, 32]];
  function tone(part, k) { return 'rgb(' + COLOURS[part].map(function (v) { return Math.round(Math.min(255, v * k)); }).join(',') + ')'; }

  var canvas = document.querySelector('.druck');
  if (!canvas) return;
  var HIGH = 64, STEP = 0.8, LAYERS = HIGH / STEP, SWEEP = 340;
  var ctx = canvas.getContext('2d'), done = document.createElement('canvas'), dctx = done.getContext('2d');
  var angle = -0.5, ct = Math.cos(0.42), st = Math.sin(0.42), cs, sn, W, H, dpr, scale, cx, cy;
  var printed = still ? LAYERS : 0, drawn = -1, seen = still, wanted = false, parked = still ? 1 : 0, sweep = null, last = 0, way = 1;
  var stage = canvas.closest('.leistung');

  function at(x, y, z) { return [cx + (x * cs + z * sn) * scale, cy - (y * ct - (-x * sn + z * cs) * st) * scale]; }
  function depth(p) { var x = 0, z = 0; p.forEach(function (q) { x += q[0]; z += q[1]; }); return (-x * sn + z * cs) / p.length; }
  function path(c, pts) { c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); }
  function layer(c, i) {
    var y = i * STEP, top = y + STEP;
    hall(y + STEP / 2).sort(function (a, b) { return depth(a) - depth(b); }).forEach(function (p) {
      var own = p.part || BRICK;
      p.forEach(function (a, n) {
        var b = p[(n + 1) % p.length], ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
        var nx = ez / len, nz = -ex / len, face = -nx * sn + nz * cs, part = a[2] || own, light;
        if (face <= 0.001) return;
        light = part === LIGHT ? 1 : 0.84 + 0.2 * face - 0.24 * (nx * cs + nz * sn);
        var q = [at(a[0], y, a[1]), at(b[0], y, b[1]), at(b[0], top, b[1]), at(a[0], top, a[1])];
        c.fillStyle = c.strokeStyle = tone(part, light); c.lineWidth = 0.7; path(c, q); c.fill(); c.stroke();
        c.strokeStyle = tone(part, light * 0.82); c.lineWidth = Math.max(0.6, scale * STEP * 0.22);
        c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.stroke();
      });
      c.fillStyle = tone(own, 1.2); path(c, p.map(function (q) { return at(q[0], top, q[1]); })); c.fill();
    });
  }
  function plate() {
    var r = 42, d = 30, i, a, b, c = dctx;
    c.fillStyle = '#d5dbd0'; path(c, [at(-r, -2, d), at(r, -2, d), at(r, 0, d), at(r, 0, -d), at(r, -2, -d), at(-r, -2, -d), at(-r, 0, -d), at(-r, 0, d)]); c.fill();
    path(c, [at(-r, -2, d), at(r, -2, d), at(r, -2, -d), at(-r, -2, -d)]); c.fill();
    c.fillStyle = '#e9ede5'; path(c, [at(-r, 0, d), at(r, 0, d), at(r, 0, -d), at(-r, 0, -d)]); c.fill();
    c.strokeStyle = '#d3dacd'; c.lineWidth = dpr;
    function line(p, q) { a = at(p[0], 0, p[1]); b = at(q[0], 0, q[1]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    for (i = -4; i <= 4; i++) line([i * r / 5, -d], [i * r / 5, d]);
    for (i = -3; i <= 3; i++) line([-r, i * d / 4], [r, i * d / 4]);
  }
  function head(x, y) {
    var u = scale, up = y - 15 * u, gap = innerWidth < 860 ? 6 : 9;
    [[1, SLATE], [-1, LIGHT], [0, BRICK]].forEach(function (f) {
      ctx.strokeStyle = tone(f[1], 1); ctx.lineWidth = 5 * dpr; ctx.beginPath();
      ctx.moveTo(x + f[0] * 1.6 * u, up); ctx.bezierCurveTo(x + f[0] * 1.6 * u, up * 0.45, cx + f[0] * gap * dpr, up * 0.55, cx + f[0] * gap * dpr, 0); ctx.stroke();
    });
    ctx.fillStyle = '#c99a35'; path(ctx, [[x - 0.6 * u, y], [x + 0.6 * u, y], [x + 2.4 * u, y - 3.2 * u], [x - 2.4 * u, y - 3.2 * u]]); ctx.fill();
    ctx.fillStyle = '#2b3029'; ctx.beginPath(); ctx.roundRect(x - 4.6 * u, y - 10 * u, 9.2 * u, 7 * u, u); ctx.fill();
    ctx.fillStyle = '#8b9385'; ctx.beginPath(); ctx.roundRect(x - 3.4 * u, y - 15 * u, 6.8 * u, 5.4 * u, [u, u, 0, 0]); ctx.fill();
  }
  function size() {
    var r = canvas.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
    W = done.width = canvas.width = Math.round(r.width * dpr); H = done.height = canvas.height = Math.round(r.height * dpr);
    scale = Math.min(W / 94, H / 122); cx = W / 2; cy = H / 2 + 36 * scale; drawn = -1;
  }
  /* The print runs by itself; scrolling on only makes each pass lay down more. */
  function due() {
    var r = stage.getBoundingClientRect(), room = r.height - innerHeight;
    return room > 40 ? Math.min(1, -r.top / (room * 0.82)) * LAYERS : 0;
  }
  function frame(now) {
    wanted = false;
    var from, t, x, y, e, i;
    if (drawn < 0) { cs = Math.cos(angle); sn = Math.sin(angle); dctx.clearRect(0, 0, W, H); plate(); drawn = 0; }
    while (drawn < printed) layer(dctx, drawn++);
    ctx.clearRect(0, 0, W, H); ctx.drawImage(done, 0, 0);
    if (seen && !sweep && printed < LAYERS) {
      sweep = { at: now, n: Math.min(LAYERS - printed, Math.max(2, Math.min(20, Math.ceil((due() - printed) / 2)))) }; way = -way;
    }
    if (sweep) {
      t = Math.min(1, (now - sweep.at) / SWEEP); e = t * t * (3 - 2 * t);
      from = printed < 40 ? 33 : printed < 53 ? 26 : 9;
      x = (e * 2 - 1) * from * -way; y = at(x, (printed + sweep.n) * STEP, printed < 53 ? 6 : 12.6);
      ctx.save(); ctx.beginPath(); if (way < 0) ctx.rect(0, 0, y[0], H); else ctx.rect(y[0], 0, W, H); ctx.clip();
      for (i = 0; i < sweep.n; i++) layer(ctx, printed + i);
      ctx.restore(); last = y; head(y[0], y[1]);
      if (t === 1) { printed += sweep.n; sweep = null; }
      ask();
    } else if (printed >= LAYERS) {
      if (parked < 1) { parked = Math.min(1, parked + 0.02); ask(); }
      e = parked * parked * (3 - 2 * parked); if (!last) last = [cx, 0];
      head(last[0] + (cx - last[0]) * e, last[1] + (17 * scale - last[1]) * e);
    } else head(cx, 17 * scale);
  }
  function ask() { if (!wanted) { wanted = true; requestAnimationFrame(frame); } }
  size(); new ResizeObserver(function () { size(); if (last) last = at(0, HIGH, 12.6); ask(); }).observe(canvas);
  new IntersectionObserver(function (e, w) { if (e[0].isIntersecting) { w.disconnect(); seen = true; ask(); } }, { threshold: 0.7 }).observe(canvas);
  var grip = null;
  canvas.addEventListener('pointerdown', function (e) { grip = [e.clientX, angle]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', function (e) { if (grip) { angle = Math.max(-1.1, Math.min(1.1, grip[1] + (e.clientX - grip[0]) / 260)); drawn = -1; ask(); } });
  ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function () { grip = null; }); });
})();
