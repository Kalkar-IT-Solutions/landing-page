/* The red thread of the start page is a filament. It leaves the laptop under the
   beech and runs down the page as one scrolls; what it reaches gets built: the
   app, then the website. Each adds a thread of its own, and all three end in the
   head that prints the town hall (druck.js). On the portfolio one thread runs from
   product to product down to the last question. */
(function () {
  'use strict';
  var main = document.querySelector('main'), svg = document.querySelector('.faden');
  if (!main || !svg) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg', R = 60;
  var builds = [].slice.call(document.querySelectorAll('.bau')), strands = [], points = [], tip = 0, wanted = false;

  function rect(q) { var m = main.getBoundingClientRect(), r = document.querySelector(q).getBoundingClientRect(); return { l: r.left - m.left, r: r.right - m.left, t: r.top - m.top, b: r.bottom - m.top, w: r.width, h: r.height }; }
  /* Straight runs with rounded corners, as SVG path. */
  function round(c) {
    var d = 'M' + c[0], i, a, b, e, r, u, v;
    for (i = 1; i < c.length - 1; i++) {
      a = c[i - 1]; b = c[i]; e = c[i + 1];
      u = Math.hypot(b[0] - a[0], b[1] - a[1]); v = Math.hypot(e[0] - b[0], e[1] - b[1]); r = Math.min(R, u / 2, v / 2) || 0.01;
      d += 'L' + [b[0] - (b[0] - a[0]) / u * r, b[1] - (b[1] - a[1]) / u * r] + 'Q' + b + ' ' + [b[0] + (e[0] - b[0]) / v * r, b[1] + (e[1] - b[1]) / v * r];
    }
    return d + 'L' + c[c.length - 1];
  }
  /* The way down the start page: corners, where the second and third thread join, the end. */
  function home(from, W, wide, edge) {
    var phones = rect('.handys .geraet:last-of-type'), first = rect('.handys .geraet'), web = rect('.laptop');
    var press = rect('.druck'), soft = rect('#software'), site = rect('#webseiten'), stage = rect('#druck');
    var mid = press.l + press.w / 2, out = web.w * 0.06 + 34, c = from(soft.t + 40), x;
    if (wide) {
      x = first.l + first.w / 2;
      c.push([x, soft.t + 40], [x, first.t + first.h / 2], [phones.l + phones.w / 2, first.t + first.h / 2], [phones.l + phones.w / 2, site.t]);
      x = web.l + web.w / 2;
      c.push([x, site.t], [x, web.t + web.h * 0.7], [web.r + out, web.t + web.h * 0.7], [web.r + out, stage.t - 60], [mid, stage.t - 60], [mid, stage.t]);
    } else {
      c.push([edge, soft.t + 40], [edge, phones.t + phones.h * 0.4], [phones.l + phones.w / 2, phones.t + phones.h * 0.4], [phones.l + phones.w / 2, phones.t + phones.h * 0.7], [edge, phones.t + phones.h * 0.7]);
      c.push([edge, web.t + web.h * 0.3], [web.r - 60, web.t + web.h * 0.3], [web.r - 60, web.t + web.h * 0.75], [edge, web.t + web.h * 0.75], [edge, stage.t - 50], [mid, stage.t - 50], [mid, stage.t]);
    }
    return { c: c, end: stage.t, joins: [wide ? phones.t + phones.h / 2 : phones.t + phones.h * 0.5, web.t + web.h * 0.6] };
  }
  /* The portfolio: down through every device and across in the gap between two. */
  function works(from, W, wide, edge) {
    var all = [].slice.call(document.querySelectorAll('.werk')), end = rect('.kontakt').t, c = from(rect('.werk').t + 40), x;
    all.forEach(function (w, i) {
      var top = rect('#' + w.id).t, d = rect('#' + w.id + ' .geraet');
      x = d.l + d.w / 2;
      if (wide) c.push([x, i ? top : top + 40], [x, i < all.length - 1 ? rect('#' + all[i + 1].id).t : end]);
      else c.push([edge, i ? top : top + 40], [edge, d.t + d.h * 0.35], [x, d.t + d.h * 0.35], [x, d.t + d.h * 0.65], [edge, d.t + d.h * 0.65]);
    });
    if (!wide) c.push([edge, end]);
    return { c: c, end: end, joins: [] };
  }
  function lay() {
    var W = main.clientWidth, wide = W >= 860, edge = W - 11, gap = wide ? 9 : 6, desk = rect('.leute'), k = desk.w / 55, way, x, probe, n, i, len;
    /* over the edge of the desk and down to the ground */
    way = (document.querySelector('.werk') ? works : home)(function (y) { return [[desk.l + 28 * k, desk.t + 39 * k], [desk.l + 34.9 * k, desk.t + 39 * k], [desk.l + 34.9 * k, y]]; }, W, wide, edge);
    svg.style.height = way.end + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + way.end);
    probe = document.createElementNS(NS, 'path'); probe.setAttribute('d', round(way.c)); len = probe.getTotalLength(); n = Math.ceil(len / 5);
    points = []; for (i = 0; i <= n; i++) { x = probe.getPointAtLength(len * i / n); points.push([x.x, x.y]); }
    /* the lowest point so far: the thread may run level, the tip never waits for it */
    var low = 0; points.forEach(function (p, i) { low = Math.max(low, p[1]); p[2] = low + i * 0.0001; });
    svg.replaceChildren(); strands = way.joins.map(function (y, i) { return [['f-schiefer', 'f-licht'][i], start(y), i ? gap : -gap]; }).concat([['f-ziegel', 0, 0]]).map(function (s) {
      var line = document.createElementNS(NS, 'polyline'); line.setAttribute('class', s[0]); svg.append(line);
      return { line: line, from: s[1], pts: points.map(function (p, i) {
        var a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return (p[0] + (b[1] - a[1]) / l * -s[2]).toFixed(1) + ',' + (p[1] + (b[0] - a[0]) / l * s[2]).toFixed(1);
      }) };
    });
    builds.forEach(function (b) { b.top = b.getBoundingClientRect().top - main.getBoundingClientRect().top; b.high = b.offsetHeight; });
  }
  function start(y) { var i = 0; while (i < points.length - 1 && points[i][1] < y) i++; return i; }
  function show(i) {
    strands.forEach(function (s) { s.line.setAttribute('points', i > s.from ? s.pts.slice(s.from, i + 1).join(' ') : ''); });
    var y = points[Math.min(i, points.length - 1)][2];
    builds.forEach(function (b) { var p = Math.max(0, Math.min(1, (y - b.top) / b.high)); b.style.setProperty('--p', p.toFixed(4)); b.classList.toggle('im-bau', p > 0 && p < 1); });
  }
  function goal() {
    var y = -main.getBoundingClientRect().top + innerHeight * 0.78, i = 0;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) return points.length - 1;
    /* the last stretch at once, so that the thread is there when the head shows */
    if (points[points.length - 1][1] < y + innerHeight * 0.24) return points.length - 1;
    while (i < points.length - 1 && points[i][2] < y) i++;
    return i;
  }
  function frame() {
    wanted = false;
    var g = still ? points.length - 1 : Math.max(goal(), Math.min(34, points.length - 1)), d = g - tip;
    tip = still || Math.abs(d) < 1 ? g : tip + Math.sign(d) * Math.max(1, Math.min(Math.abs(d) * 0.09, 40)); show(Math.round(tip));
    if (tip !== g) ask();
  }
  function ask() { if (!wanted) { wanted = true; requestAnimationFrame(frame); } }
  function again() { lay(); tip = Math.min(tip, points.length - 1); ask(); }
  again(); addEventListener('scroll', ask, { passive: true }); new ResizeObserver(again).observe(main);
})();
