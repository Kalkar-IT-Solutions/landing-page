// Tourenfuchs: the finger on the profile moves the walker on the map, and the
// line of the profile runs on as a trail to the end of the page.
(function () {
  var find = function (sel, from) { return (from || document).querySelector(sel); };
  var tour = find('[data-tour]'), points = JSON.parse(tour.dataset.tour), km = +tour.dataset.lang;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var input = find('input', tour), lot = find('.lot', tour), me = find('[data-ich]');
  var number = function (v, d) { return v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var go = function () {
    var i = +input.value, p = points[i], part = i / (points.length - 1);
    me.setAttribute('cx', p[0]); me.setAttribute('cy', p[1]);
    lot.style.left = part * 100 + '%'; lot.style.top = p[4] + '%';
    find('[data-km]', tour).textContent = number(part * km, 1);
    find('[data-hm]', tour).textContent = number(p[2], 0);
    find('[data-grad]', tour).textContent = number(Math.abs(p[3]), 0);
    find('[data-wohin]', tour).textContent = p[3] < 0 ? 'bergab' : 'bergauf';
    input.setAttribute('aria-valuetext', number(part * km, 1) + ' Kilometer, ' + number(p[2], 0) + ' Meter hoch, ' + number(Math.abs(p[3]), 0) + ' Prozent ' + (p[3] < 0 ? 'bergab' : 'bergauf'));
  };
  input.addEventListener('input', go);
  go();

  var svg = find('.weg', tour), done, dot, halo, line, length = 0, heights = [];
  var el = function (name, attrs) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', name);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return svg.appendChild(e);
  };
  // Straight pieces with round corners, then a little wander, as trails do.
  var trail = function (p, calm) {
    var d = 'M' + p[0];
    for (var i = 1; i < p.length - 1; i++) {
      var a = p[i - 1], b = p[i], c = p[i + 1], ab = Math.hypot(a[0] - b[0], a[1] - b[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(b[2] || 90, ab / 2, bc / 2);
      d += 'L' + (b[0] + (a[0] - b[0]) * r / ab) + ' ' + (b[1] + (a[1] - b[1]) * r / ab) + 'Q' + b[0] + ' ' + b[1] + ' ' + (b[0] + (c[0] - b[0]) * r / bc) + ' ' + (b[1] + (c[1] - b[1]) * r / bc);
    }
    d += 'L' + p[p.length - 1][0] + ' ' + p[p.length - 1][1];
    var raw = document.createElementNS('http://www.w3.org/2000/svg', 'path'); raw.setAttribute('d', d);
    var L = raw.getTotalLength(), n = Math.ceil(L / 12), out = '';
    for (i = 0; i <= n; i++) {
      var s = i / n * L, q = raw.getPointAtLength(s), v = raw.getPointAtLength(Math.min(L, s + 2)), u = raw.getPointAtLength(Math.max(0, s - 2)), l = Math.hypot(v.x - u.x, v.y - u.y) || 1;
      var off = calm * Math.min(1, s / 80, (L - s) / 80) * (Math.sin(s / 41) + 0.7 * Math.sin(s / 23 + 1.3));
      out += (i ? 'L' : 'M') + (q.x - (v.y - u.y) / l * off).toFixed(1) + ' ' + (q.y + (v.x - u.x) / l * off).toFixed(1);
    }
    return out;
  };
  var lay = function () {
    var box = tour.getBoundingClientRect(), W = box.width, small = innerWidth < 900, k = small ? 0.62 : 1;
    var at = function (sel) { var r = find(sel, tour).getBoundingClientRect(); return { l: r.left - box.left, r: r.right - box.left, x: r.left - box.left + r.width / 2, t: r.top - box.top, b: r.bottom - box.top, h: r.height }; };
    var profile = at('.bogen'), watch = at('.rast-1 .bilder'), phones = at('.rast-2 .bilder'), mac = at('.rast-3 .bilder'), goal = at('.ziel');
    // Behind one of the two devices, not in the gap between them.
    watch.x -= (watch.r - watch.l) * 0.25; phones.x += (phones.r - phones.l) * 0.25;
    var end = profile.t + profile.h * points[points.length - 1][4] / 100, way = [[profile.r, end], [profile.r + (small ? 4 : 10), profile.b + 40 * k]];
    // On a phone the trail passes beside the words.
    var word = function (n, x) { if (small) { var w = at('.rast-' + n + ' .wort'); way.push([x, w.t + 10], [x, w.b]); } };
    // The turn right before the watch: in from the side, sharply down.
    way.push([W * 0.72, profile.b + 120 * k], [W * 0.5, profile.b + 90 * k]);
    if (small) word(1, 20); else way.push([watch.x, watch.t - 130, 26]);
    way.push([watch.x, watch.t + 20], [watch.x, watch.b]);
    // The closed stretch, and the way round it.
    var y = watch.b + (small ? 78 : 150), from = [W * (small ? 0.265 : 0.34), y, 14], to = [W * (small ? 0.78 : 0.62), y, 14];
    way.push([watch.x, watch.b + 40], from, [from[0] + W * 0.03, y + 112 * k, 60], [to[0] - W * 0.04, y + 122 * k, 60], to);
    word(2, W - 20);
    if (!small) way.push([phones.x, y + 30]);
    way.push([phones.x, phones.t + 20], [phones.x, phones.b]);
    way.push([W * 0.6, phones.b + 120 * k], [W * 0.4, phones.b + 100 * k]);
    word(3, 20);
    way.push([mac.x, mac.t + 20], [mac.x, mac.b], [W * 0.44, mac.b + 110 * k], [W * 0.5, goal.t]);

    svg.textContent = '';
    var d = trail(way, small ? 2.5 : 5);
    el('path', { class: 'zu', d: 'M' + from[0] + ' ' + y + 'H' + to[0] });
    el('circle', { class: 'schild', cx: (from[0] + to[0]) / 2, cy: y, r: small ? 13 : 19 });
    el('path', { class: 'rand', d: d });
    el('path', { class: 'vor', d: d });
    done = el('path', { class: 'war', d: d }); line = done;
    length = done.getTotalLength(); heights = [];
    for (var l = 0; l <= length; l += 12) heights.push(done.getPointAtLength(l).y);
    halo = el('circle', { class: 'hof', r: 24 }); dot = el('circle', { class: 'du', r: 10 });
    if (still) { dot.remove(); halo.remove(); } else show();
  };
  var here = 0, moving = false;
  var show = function () {
    done.setAttribute('stroke-dasharray', here + ' ' + (length + 50));
    var p = line.getPointAtLength(here);
    [dot, halo].forEach(function (c) { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.style.opacity = here > 2 ? 1 : 0; });
  };
  var step = function () {
    var eye = innerHeight * 0.6 - tour.getBoundingClientRect().top, i = 0;
    while (i < heights.length - 1 && heights[i] < eye) i++;
    var goal = scrollY + innerHeight > document.documentElement.scrollHeight - 60 ? length : i * 12, d = goal - here;
    here += Math.abs(d) < 1 ? d : d * 0.09;
    show();
    moving = here !== goal;
    if (moving) requestAnimationFrame(step);
  };
  var follow = function () { if (!moving && !still) { moving = true; requestAnimationFrame(step); } };
  lay();
  new ResizeObserver(function () { lay(); follow(); }).observe(tour);
  addEventListener('scroll', follow, { passive: true });
})();
