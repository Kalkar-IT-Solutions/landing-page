/* What comes off the printer: the town hall of Kalkar. A model is a function of the height that gives the
   outlines of that layer; the layers are stacked from the plate up, which is
   how the printer does it and why nothing needs sorting by hand. */
(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* An outline is a list of [x, z, dark]; dark marks the wall from this corner
     to the next as lying in a recess. z points to the viewer. */
  function box(x0, x1, z0, z1) { return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }
  /* A box with recesses in its front wall: [from, to] along x, right to left. */
  function front(x0, x1, z0, z1, gaps, deep) {
    var o = [[x0, z0], [x1, z0], [x1, z1]];
    gaps.slice().sort(function (a, b) { return b[1] - a[1]; }).forEach(function (g) {
      o.push([g[1], z1, 1], [g[1], z1 - deep, 1], [g[0], z1 - deep, 1], [g[0], z1]);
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
    if (between(y, 32, 51.7)) { t = (y - 32) / 19.7; l.push(box(-25 + 15 * t, 25 - 15 * t, -10.5 * (1 - t), 10.5 * (1 - t))); }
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
    if (between(y, 45.5, 64)) { t = 5.8 * (1 - (y - 45.5) / 18.5); l.push(box(-t, t, 12.6 - t, 12.6 + t)); }
    return l;
  }
  function printer(canvas, model, o) {
    var ctx = canvas.getContext('2d'), done = document.createElement('canvas'), dctx = done.getContext('2d');
    var angle = o.angle, tilt = o.tilt, layers = Math.ceil(o.high / o.step), printed = 0, drawn = 0;
    var W, H, scale, cx, cy, wanted = false, seen = still, cs, sn, ct = Math.cos(tilt), st = Math.sin(tilt);
    function at(x, y, z) { return [cx + (x * cs + z * sn) * scale, cy - (y * ct - (-x * sn + z * cs) * st) * scale]; }
    function depth(p) { var x = 0, z = 0; p.forEach(function (q) { x += q[0]; z += q[1]; }); return (-x * sn + z * cs) / p.length; }
    function path(c, pts) { c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); }
    function tone(k) { return 'rgb(' + o.colour.map(function (v) { return Math.round(Math.min(255, v * k)); }).join(',') + ')'; }
    function layer(i) {
      var y = i * o.step, top = y + o.step;
      model(y + o.step / 2).sort(function (a, b) { return depth(a) - depth(b); }).forEach(function (p) {
        p.forEach(function (a, n) {
          var b = p[(n + 1) % p.length], ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
          var nx = ez / len, nz = -ex / len, face = -nx * sn + nz * cs, side;
          if (face <= 0.001) return;
          side = nx * cs + nz * sn;
          var light = 0.8 + 0.2 * face - 0.24 * side; if (a[2]) light *= 0.55;
          var q = [at(a[0], y, a[1]), at(b[0], y, b[1]), at(b[0], top, b[1]), at(a[0], top, a[1])];
          dctx.fillStyle = dctx.strokeStyle = tone(light); dctx.lineWidth = 0.7; path(dctx, q); dctx.fill(); dctx.stroke();
          dctx.strokeStyle = tone(light * 0.8); dctx.lineWidth = Math.max(0.6, scale * o.step * 0.22);
          dctx.beginPath(); dctx.moveTo(q[0][0], q[0][1]); dctx.lineTo(q[1][0], q[1][1]); dctx.stroke();
        });
        dctx.fillStyle = tone(1.2); path(dctx, p.map(function (q) { return at(q[0], top, q[1]); })); dctx.fill();
      });
    }
    function plate() {
      var r = o.plate, i, a, b;
      dctx.fillStyle = '#d5dbd0'; path(dctx, [at(-r, -2, r * 0.72), at(r, -2, r * 0.72), at(r, -2, -r * 0.72), at(-r, -2, -r * 0.72)]); dctx.fill();
      dctx.fillStyle = '#e9ede5'; path(dctx, [at(-r, 0, r * 0.72), at(r, 0, r * 0.72), at(r, 0, -r * 0.72), at(-r, 0, -r * 0.72)]); dctx.fill();
      dctx.strokeStyle = '#d3dacd'; dctx.lineWidth = 1;
      for (i = -4; i <= 4; i++) {
        a = at(i * r / 5, 0, -r * 0.72); b = at(i * r / 5, 0, r * 0.72); dctx.beginPath(); dctx.moveTo(a[0], a[1]); dctx.lineTo(b[0], b[1]); dctx.stroke();
        if (Math.abs(i) < 4) { a = at(-r, 0, i * r * 0.18); b = at(r, 0, i * r * 0.18); dctx.beginPath(); dctx.moveTo(a[0], a[1]); dctx.lineTo(b[0], b[1]); dctx.stroke(); }
      }
    }
    function nozzle(p) {
      var u = scale;
      ctx.fillStyle = '#c99a35'; path(ctx, [[p[0] - 0.7 * u, p[1]], [p[0] + 0.7 * u, p[1]], [p[0] + 2.4 * u, p[1] - 3.4 * u], [p[0] - 2.4 * u, p[1] - 3.4 * u]]); ctx.fill();
      ctx.fillStyle = '#2b3029'; ctx.fillRect(p[0] - 4 * u, p[1] - 9 * u, 8 * u, 5.6 * u);
      ctx.fillStyle = '#8b9385'; ctx.fillRect(p[0] - 2.6 * u, p[1] - 16 * u, 5.2 * u, 7 * u);
      ctx.strokeStyle = tone(1); ctx.lineWidth = 0.9 * u; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 16 * u); ctx.bezierCurveTo(p[0], p[1] - 30 * u, p[0] + 10 * u, p[1] - 40 * u, p[0] + 16 * u, -10); ctx.stroke();
    }
    function size() {
      var r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      W = done.width = canvas.width = Math.round(r.width * d); H = done.height = canvas.height = Math.round(r.height * d);
      scale = Math.min(W / o.wide, H / o.tall); cx = W / 2; cy = H * o.foot; drawn = -1;
    }
    function frame() {
      wanted = false;
      var n = Math.min(layers, Math.floor(printed)), t, l, p;
      if (drawn < 0) { cs = Math.cos(angle); sn = Math.sin(angle); dctx.clearRect(0, 0, W, H); plate(); drawn = 0; }
      while (drawn < n) layer(drawn++);
      ctx.clearRect(0, 0, W, H); ctx.drawImage(done, 0, 0);
      if (seen && printed < layers) {
        l = model((n + 0.5) * o.step); p = l[l.length - 1 - Math.floor(printed * 0.5) % l.length] || l[0];
        t = p[Math.floor(printed * 3) % p.length];
        nozzle(at(t[0], n * o.step, t[1])); printed += o.speed; ask();
      }
    }
    function ask() { if (!wanted) { wanted = true; requestAnimationFrame(frame); } }
    if (still) printed = layers;
    size(); new ResizeObserver(function () { size(); ask(); }).observe(canvas);
    new IntersectionObserver(function (e, w) { if (e[0].isIntersecting) { w.disconnect(); seen = true; ask(); } }, { threshold: 0.5 }).observe(canvas);
    if (o.turn) {
      var from = null;
      canvas.addEventListener('pointerdown', function (e) { from = [e.clientX, angle]; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener('pointermove', function (e) { if (from) { angle = Math.max(-1.1, Math.min(1.1, from[1] + (e.clientX - from[0]) / 260)); drawn = -1; ask(); } });
      ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function () { from = null; }); });
    }
  }
  var brick = [178, 78, 52];
  var a = document.querySelector('.druck');
  if (a) printer(a, hall, { high: 64, step: 0.8, angle: -0.5, tilt: 0.42, colour: brick, plate: 42, wide: 92, tall: 90, foot: 0.76, speed: 0.26, turn: true });
})();
