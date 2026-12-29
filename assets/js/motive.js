// The motifs in the opening of the product pages (layouts/_partials/produkt/
// motiv/). Each is found by its data attribute; without this script the pages
// show the first state.
(function () {
  var find = function (sel, from) { return (from || document).querySelector(sel); };
  var all = function (sel, from) { return Array.prototype.slice.call((from || document).querySelectorAll(sel)); };
  var press = function (list, one) { list.forEach(function (b) { b.setAttribute('aria-pressed', String(b === one)); }); };

  // Things in a row: say what the picked one does, and send the train there.
  var row = find('[data-reihe]');
  if (row) {
    var things = all('.figuren button', row);
    var train = find('.strecke img', row);
    var where = function (to) {
      var box = row.getBoundingClientRect(), b = to.getBoundingClientRect();
      // The engine stops at the building, a long train trails off the page.
      var head = Math.min(b.left - box.left + b.width / 2 + 50, box.width - 8);
      return head - train.offsetWidth;
    };
    var stand = function (x) { train.style.transform = 'translateX(' + x + 'px)'; };
    var jump = function (x) { train.style.transition = 'none'; stand(x); train.getBoundingClientRect(); train.style.transition = ''; };
    // The old train leaves to the right, the one of this building comes in
    // from the left. A click in between just changes which one comes.
    var picked = things[0], leaving = 0;
    var call = function () {
      if (!train) return;
      clearTimeout(leaving);
      stand(row.clientWidth + 20);
      leaving = setTimeout(function () {
        train.src = picked.dataset.zug;
        train.style.width = picked.dataset.breite / 2 + 'px';
        jump(-picked.dataset.breite / 2 - 20);
        stand(where(picked));
      }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750);
    };
    things.forEach(function (b) {
      if (b.dataset.zug) new Image().src = b.dataset.zug;
      b.addEventListener('click', function () {
        if (b === picked) return;
        picked = b;
        press(things, b);
        find('.sagt strong', row).textContent = b.dataset.name;
        find('.sagt span', row).textContent = b.dataset.text;
        call();
      });
    });
    if (train) {
      jump(where(picked));
      addEventListener('resize', function () { jump(where(picked)); });
    }
  }

  // Trains that cross the page as it scrolls by (Bahnbaron).
  var rides = all('[data-fahrt]');
  if (rides.length) {
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches, asked = false;
    var roll = function () {
      asked = false;
      rides.forEach(function (r) {
        var t = r.firstElementChild, w = r.clientWidth, part = still ? 0.5 : 1 - r.getBoundingClientRect().top / innerHeight;
        if (part < -0.2 || part > 1.3) return;
        t.style.transform = 'translateX(' + (part * (w + t.offsetWidth) - t.offsetWidth).toFixed(1) + 'px)';
      });
    };
    addEventListener('scroll', function () { if (!asked) { asked = true; requestAnimationFrame(roll); } }, { passive: true });
    addEventListener('resize', roll);
    roll();
  }

  // The battlefield (Panzergefecht): the tank drives to the pointer and leaves
  // its tracks, a click fires. Nothing runs while it stands still.
  var field = find('[data-feld]');
  if (field) {
    var tank = find('.panzer', field), canvas = find('canvas', field), ink = canvas.getContext('2d');
    var W, H, x, y0, angle = -0.42, goal = null, speed = 1.5, trail = [], shells = [], puffs = [], running = false, last = 0;
    var size = function () {
      var d = Math.min(2, devicePixelRatio || 1); W = field.clientWidth; H = field.clientHeight;
      canvas.width = W * d; canvas.height = H * d; ink.setTransform(d, 0, 0, d, 0, 0);
      if (x === undefined) { x = W * (W < 700 ? 0.6 : 0.72); y0 = H * (W < 700 ? 0.82 : 0.6); }
      x = Math.min(x, W - 40); y0 = Math.min(y0, H - 40);
      place(); paint();
    };
    var place = function () { tank.style.transform = 'translate(' + (x - tank.offsetWidth / 2) + 'px,' + (y0 - tank.offsetHeight / 2) + 'px) rotate(' + angle + 'rad)'; };
    var paint = function () {
      ink.clearRect(0, 0, W, H);
      ink.strokeStyle = 'rgba(255, 179, 0, .9)'; ink.lineWidth = 5;
      ink.beginPath(); ink.arc(W * 0.6, H * 0.55, Math.max(W, H) * 0.56, 0, 7); ink.stroke();
      ink.fillStyle = 'rgba(80, 52, 14, .26)';
      trail.forEach(function (t) { ink.save(); ink.translate(t[0], t[1]); ink.rotate(t[2]); var s = tank.offsetWidth / 190; ink.fillRect(-2, -36 * s, 5, 15 * s); ink.fillRect(-2, 21 * s, 5, 15 * s); ink.restore(); });
      ink.fillStyle = '#231804';
      shells.forEach(function (s) { ink.beginPath(); ink.arc(s.x, s.y, 5, 0, 7); ink.fill(); });
      puffs.forEach(function (p) { ink.fillStyle = 'rgba(255, 179, 0, ' + (1 - p.t) + ')'; ink.beginPath(); ink.arc(p.x, p.y, 10 + 46 * p.t, 0, 7); ink.fill(); });
    };
    var tick = function (now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var busy = false;
      if (goal) {
        var dx = goal[0] - x, dy = goal[1] - y0, far = Math.hypot(dx, dy);
        if (far > 70) {
          var turn = Math.atan2(dy, dx) - angle; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
          angle += Math.max(-3 * dt, Math.min(3 * dt, turn));
          var go = 210 * speed * dt * Math.max(0, Math.cos(turn));
          x += Math.cos(angle) * go; y0 += Math.sin(angle) * go; busy = true;
          var end = trail[trail.length - 1];
          if (!end || Math.hypot(end[0] - x, end[1] - y0) > 11) { trail.push([x, y0, angle]); if (trail.length > 260) trail.shift(); }
          place();
        }
      }
      shells = shells.filter(function (s) {
        s.x += Math.cos(s.a) * 900 * dt; s.y += Math.sin(s.a) * 900 * dt; s.left -= 900 * dt;
        if (s.left <= 0) puffs.push({ x: s.x, y: s.y, t: 0 });
        return s.left > 0;
      });
      puffs = puffs.filter(function (p) { p.t += dt * 2.2; return p.t < 1; });
      busy = busy || shells.length > 0 || puffs.length > 0;
      paint();
      running = busy;
      if (busy) requestAnimationFrame(tick);
    };
    var wake = function () { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
    var spot = function (e) { var b = field.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    field.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !calm) { goal = spot(e); wake(); } });
    field.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      var p = spot(e), a = Math.atan2(p[1] - y0, p[0] - x);
      if (e.pointerType !== 'mouse') goal = p; else angle = a;
      shells.push({ x: x + Math.cos(a) * 60, y: y0 + Math.sin(a) * 60, a: a, left: Math.max(30, Math.hypot(p[0] - x, p[1] - y0) - 60) });
      place(); wake();
    });
    all('.garage button').forEach(function (b) {
      b.addEventListener('click', function () { tank.src = find('img', b).src; speed = Number(b.dataset.tempo); });
    });
    tank.complete ? size() : tank.addEventListener('load', size, { once: true });
    addEventListener('resize', size);
  }

  // The bus cable of Busclear: a green sheath down the page, at every section a
  // branch to a bus terminal, and telegrams that run along it as light.
  var house = find('[data-leitung]');
  if (house) {
    var board = find('.leitung', house), drawing = board, spots = [], trunk = null, thick = 14;
    var el = function (name, attrs, into) {
      var e = document.createElementNS('http://www.w3.org/2000/svg', name);
      Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      return (into || drawing).appendChild(e);
    };
    // The light runs on a layer of its own: laying the cable anew, because a
    // picture came in or the list grew, must not stop it.
    drawing = el('g', {});
    var light = el('g', {}, board);
    var cable = function (d, id) {
      var k = thick / 14;
      el('path', { class: 'schatten', d: d, 'stroke-width': 22 * k, transform: 'translate(' + 5 * k + ' ' + 5 * k + ')' });
      el('path', { class: 'schatten', d: d, 'stroke-width': 16 * k, transform: 'translate(' + 3 * k + ' ' + 3 * k + ')' });
      var body = el('path', { class: 'm1', d: d, 'stroke-width': 14 * k });
      if (id) body.id = id;
      el('path', { class: 'm2', d: d, 'stroke-width': 11 * k, transform: 'translate(' + -0.9 * k + ' ' + -0.9 * k + ')' });
      el('path', { class: 'm3', d: d, 'stroke-width': 5 * k, transform: 'translate(' + -2 * k + ' ' + -2 * k + ')' });
      el('path', { class: 'm4', d: d, 'stroke-width': 1.5 * k, transform: 'translate(' + -3 * k + ' ' + -3 * k + ')' });
      return body;
    };
    var core = function (d, dark, colour, light) {
      var k = thick / 14;
      el('path', { d: d, stroke: dark, 'stroke-width': 4.4 * k });
      el('path', { d: d, stroke: colour, 'stroke-width': 3 * k, transform: 'translate(-.4 -.4)' });
      el('path', { d: d, stroke: light, 'stroke-width': 0.9 * k, transform: 'translate(' + -0.9 * k + ' ' + -1.1 * k + ')' });
    };
    // The terminal: red for plus, dark grey for minus, four holes each.
    var terminal = function (x, y) {
      var k = thick / 14, g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + k + ')' });
      el('rect', { x: 2.5, y: -16, width: 25, height: 36, rx: 3, fill: '#1c2a14', 'fill-opacity': 0.16 }, g);
      [[-18, '#8f1d16', '#cf3a2e', '#ee7a6d'], [0, '#1d2022', '#43484c', '#7b8287']].forEach(function (c) {
        el('rect', { x: 0, y: c[0], width: 25, height: 18, rx: 2.4, fill: c[1] }, g);
        el('rect', { x: 0, y: c[0], width: 23.6, height: 16.4, rx: 2.2, fill: c[2] }, g);
        el('rect', { x: 1.6, y: c[0] + 1.2, width: 20, height: 1.5, rx: 0.7, fill: c[3] }, g);
        [6, 12, 18].forEach(function (h) { el('circle', { cx: h, cy: c[0] + 9, r: 2.1, fill: c[1] }, g); });
      });
    };
    // How far along the trunk a height is.
    var along = function (y) {
      var a = 0, b = trunk.getTotalLength();
      for (var i = 0; i < 18; i++) { var m = (a + b) / 2; if (trunk.getPointAtLength(m).y < y) a = m; else b = m; }
      return a;
    };
    var lay = function () {
      var box = house.getBoundingClientRect(), into = parseFloat(getComputedStyle(house).paddingLeft), small = into < 90;
      thick = small ? 9 : 14;
      var k = thick / 14, x = small ? 13 : into * 0.3, sway = small ? 3 : 13, gap = small ? 9 : 26, end = into - gap - 25 * k;
      drawing.textContent = '';
      spots = all('.knoten', house).map(function (s) {
        var h = find('h1, h2, .dazu, .geraete', s), r = h.getBoundingClientRect(), text = !h.classList.contains('geraete');
        var line = text ? parseFloat(getComputedStyle(h).lineHeight) || 40 : Math.min(r.height, 120);
        return { y: r.top - box.top + line / 2 };
      });
      var last = spots[spots.length - 1], d = 'M' + x + ' -4', before = -4;
      spots.forEach(function (s, i) {
        var stop = s === last ? s.y - 60 * k : s.y, side = i % 2 ? -sway : sway, third = (stop - before) / 3;
        d += 'C' + (x + side) + ' ' + (before + third) + ' ' + (x + side) + ' ' + (stop - third) + ' ' + x + ' ' + stop;
        before = stop;
      });
      var cut = end - (small ? 9 : 25);
      d += 'C' + x + ' ' + (last.y - 14 * k) + ' ' + (x + 8 * k) + ' ' + last.y + ' ' + cut + ' ' + last.y;
      // Branches first, so that the trunk lies on top of them.
      // Each leaves the trunk in its direction, its end hidden under it.
      trunk = el('path', { d: d });
      spots.forEach(function (s) {
        s.from = s.y - 74 * k;
        if (s === last) return;
        var at = along(s.from), p = trunk.getPointAtLength(at), q = trunk.getPointAtLength(at + 10), lean = (q.x - p.x) / 10;
        s.branch = cable('M' + p.x + ' ' + p.y + 'C' + (p.x + lean * 58 * k) + ' ' + (p.y + 58 * k) + ' ' + (x + 14 * k) + ' ' + s.y + ' ' + cut + ' ' + s.y);
      });
      trunk.remove();
      trunk = cable(d, 'busleitung');
      spots.forEach(function (s) {
        var a = 'M' + cut + ' ', b = 'C' + (cut + 9 * k) + ' ' + s.y + ' ' + (end - 10 * k) + ' ';
        if (!small) {
          // The spare pair, yellow and white, bent back as an electrician leaves it.
          core(a + (s.y - 2) + 'c9 -3 9 -13 -3 -15', '#a98a12', '#f0cf3a', '#fff0a8');
          core(a + (s.y + 2) + 'c9 3 9 13 -3 15', '#9aa09a', '#f3f4f0', '#ffffff');
        }
        core(a + (s.y - 1.5 * k) + b + (s.y - 9 * k) + ' ' + (end + 3) + ' ' + (s.y - 9 * k), '#8f1d16', '#cf3a2e', '#f09a90');
        core(a + (s.y + 1.5 * k) + b + (s.y + 9 * k) + ' ' + (end + 3) + ' ' + (s.y + 9 * k), '#15181a', '#3b4044', '#8b9297');
        el('path', { class: 'schnitt', d: 'M' + cut + ' ' + (s.y - 5.4 * k) + 'v' + 10.8 * k, 'stroke-width': 3 * k });
        terminal(end, s.y);
      });
      if (!small) {
        var print = el('textPath', { href: '#busleitung', startOffset: 60 }, el('text', { dy: 2.6 }));
        print.textContent = new Array(Math.ceil(trunk.getTotalLength() / 330)).join('KNX   TP1   2 × 2 × 0,8 mm' + new Array(26).join('\u00a0'));
      }
      house.classList.add('verlegt');
    };
    var run = function (path, from, to, wait) {
      var time = Math.abs(to - from) / 0.85;
      ['hof', 'puls'].forEach(function (c, i) {
        var p = el('path', { class: c, d: path.getAttribute('d'), 'stroke-width': thick * (i ? 0.3 : 0.75), 'stroke-dasharray': (i ? 26 : 40) + ' 99999', 'stroke-dashoffset': 99 }, light);
        p.animate([{ strokeDashoffset: -from, opacity: 1 }, { opacity: 1, offset: 0.7 }, { strokeDashoffset: -to, opacity: 0 }], { duration: time, delay: wait }).onfinish = function () { p.remove(); };
      });
      return time;
    };
    var quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var send = function (s) {
      if (quiet || !trunk) return;
      var wait = s.branch ? run(s.branch, s.branch.getTotalLength(), 0, 0) : 0, at = along(s.from), all = trunk.getTotalLength();
      run(trunk, at, Math.min(all, at + 1500), wait);
      run(trunk, at, Math.max(0, at - 1500), wait);
    };
    lay();
    new ResizeObserver(lay).observe(house);
    all('.probe button', house).forEach(function (b) { b.addEventListener('click', function () { send(spots[1]); }); });
    // A bus is never silent for long: now and then something near the reader talks.
    setInterval(function () {
      if (document.hidden) return;
      var top = house.getBoundingClientRect().top, near = spots.filter(function (s) { return s.y + top > -200 && s.y + top < innerHeight + 200; });
      if (near.length) send(near[Math.floor(Math.random() * near.length)]);
    }, 2600);
  }

  // The date line of the front page (Morgenausgabe).
  var today = find('[data-heute]');
  if (today) today.textContent = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  // The pile of slips: each one read is gone.
  var pile = find('[data-stapel]');
  if (pile) {
    var slips = all('.ausschnitt', pile), says = find('.sagt', pile), first = says.textContent;
    var left = function () { return slips.filter(function (s) { return !s.classList.contains('gelesen'); }); };
    var show = function () {
      var rest = left();
      slips.forEach(function (s) { s.tabIndex = s === rest[rest.length - 1] ? 0 : -1; });
      pile.classList.toggle('fertig', !rest.length);
      says.textContent = rest.length === slips.length ? first : rest.length ? 'Noch ' + rest.length + ' in dieser Ausgabe.' : '';
      return rest;
    };
    slips.forEach(function (s) {
      s.addEventListener('click', function () {
        s.classList.add('gelesen');
        var rest = show();
        (rest.length ? rest[rest.length - 1] : find('[data-neu]', pile)).focus({ preventScroll: true });
      });
    });
    find('[data-neu]', pile).addEventListener('click', function () {
      slips.forEach(function (s) { s.classList.remove('gelesen'); });
      show();
    });
    show();
  }

  // The walk: the profile from its points [km, m], drawn as in the app: a calm
  // green line that takes a colour only where it gets steep (on foot from 8, 12
  // and 18 percent, ProfileView.gradeLevel).
  var walk = find('[data-hoehe]');
  if (walk) {
    var points = JSON.parse(walk.dataset.hoehe), places = JSON.parse(walk.dataset.stellen);
    var length = points[points.length - 1][0], svg = find('svg', walk), input = find('input', walk), me = find('.ich', walk);
    var heights = points.map(function (p) { return p[1]; }), low = Math.min.apply(null, heights), high = Math.max.apply(null, heights);
    var rise = points.slice(1).map(function (p, i) { return (p[1] - points[i][1]) / (p[0] - points[i][0]); });
    // A round line through the points that never overshoots one of them.
    var lean = points.map(function (p, i) {
      if (!i || i === points.length - 1) return rise[i ? i - 1 : 0];
      return rise[i - 1] * rise[i] <= 0 ? 0 : 2 * rise[i - 1] * rise[i] / (rise[i - 1] + rise[i]);
    });
    var height = function (km) {
      var i = 1;
      while (i < points.length - 1 && points[i][0] < km) i++;
      var a = points[i - 1], b = points[i], h = b[0] - a[0], t = Math.max(0, Math.min(1, (km - a[0]) / h));
      return a[1] * (1 + 2 * t) * (1 - t) * (1 - t) + h * lean[i - 1] * t * (1 - t) * (1 - t) + b[1] * t * t * (3 - 2 * t) + h * lean[i] * t * t * (t - 1);
    };
    var slope = function (km) { var a = Math.max(0, km - 0.05), b = Math.min(length, km + 0.05); return (height(b) - height(a)) / (b - a) / 10; };
    var y = function (m) { return 270 - (m - low) / (high - low) * 230; };
    var level = function (s) { s = Math.abs(s); return s >= 18 ? 3 : s >= 12 ? 2 : s >= 8 ? 1 : 0; };
    var draw = function (cls, d) { var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('class', cls); p.setAttribute('d', d); svg.appendChild(p); return p; };
    var n = 220, at = function (i) { return (i / n * 1200).toFixed(1) + ' ' + y(height(i / n * length)).toFixed(1); };
    var line = function (from, to) { for (var d = 'M' + at(from), i = from + 1; i <= to; i++) d += 'L' + at(i); return d; };
    draw('flaeche', line(0, n) + 'V300H0z');
    var gone = draw('gegangen', '');
    for (var from = 0, i = 1; i <= n; i++) {
      var now = level(slope((from + 0.5) / n * length));
      if (i === n || level(slope((i + 0.5) / n * length)) !== now) { draw('linie stufe-' + now, line(from, i)); from = i; }
    }
    var number = function (v, d) { return v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }); };
    var go = function () {
      var part = input.value / 1000, km = part * length, m = height(km);
      me.style.left = part * 100 + '%';
      me.style.top = y(m) / 3 + '%';
      gone.setAttribute('d', part ? line(0, Math.max(1, Math.round(part * n))) + 'V300H0z' : '');
      find('[data-km]', walk).textContent = number(km, 1);
      find('[data-hm]', walk).textContent = number(m, 0);
      find('[data-grad]', walk).textContent = number(slope(km), 0);
      var here = places.filter(function (s) { return s.ab <= km; }).pop();
      find('[data-was]', walk).textContent = here.text;
      input.setAttribute('aria-valuetext', number(km, 1) + ' Kilometer, ' + number(m, 0) + ' Meter hoch. ' + here.text);
    };
    input.addEventListener('input', go);
    go();
  }

  // The photo: pick, rate, adjust. Every photo keeps its own settings.
  var photo = find('[data-foto]');
  if (photo) {
    var big = find('.gross-foto', photo), strip = all('.streifen button', photo), stars = all('[data-stern]', photo), knobs = all('[data-r]', photo);
    var set = strip.map(function () { return { licht: 100, farbe: 100, waerme: 0, sterne: 0 }; }), now = 0;
    var paint = function () {
      var s = set[now];
      big.style.filter = 'brightness(' + s.licht / 100 + ') saturate(' + s.farbe / 100 + ') sepia(' + s.waerme / 100 + ')';
      find('img', strip[now]).style.filter = big.style.filter;
      find('i', strip[now]).textContent = '★'.repeat(s.sterne);
      knobs.forEach(function (k) { k.value = s[k.dataset.r]; });
      stars.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.stern) <= s.sterne)); });
      press(strip, strip[now]);
    };
    var open = function (i) { now = i; big.src = strip[i].dataset.src; big.alt = strip[i].dataset.alt; paint(); };
    strip.forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
    knobs.forEach(function (k) { k.addEventListener('input', function () { set[now][k.dataset.r] = Number(k.value); paint(); }); });
    stars.forEach(function (b) {
      b.addEventListener('click', function () { var v = Number(b.dataset.stern); set[now].sterne = set[now].sterne === v ? 0 : v; paint(); });
    });
  }

  // The push button: every press puts its telegrams on the bus.
  var bus = find('[data-bus]');
  if (bus) {
    var list = find('.telegramme', bus), light = false;
    var say = function (raw, text) {
      var li = document.createElement('li'), code = document.createElement('code'), span = document.createElement('span');
      code.textContent = raw; span.textContent = text;
      li.append(code, span);
      list.prepend(li);
      while (list.children.length > 4) list.lastChild.remove();
    };
    var later = function (ms, fn) { setTimeout(fn, ms); };
    var lamp = function (on) {
      light = on;
      bus.classList.toggle('an', on);
      find('[data-taste="licht"]', bus).setAttribute('aria-pressed', String(on));
      say('1.1.10 → 1/1/0  0' + (on ? 1 : 0), 'Der Aktor meldet: Licht im Wohnzimmer ist ' + (on ? 'an.' : 'aus.'));
    };
    var blind = function (raw, text) { say('1.1.12 → 3/0/0  ' + raw, text); };
    var keys = {
      licht: function () {
        var on = !light;
        say('1.1.30 → 1/0/0  0' + (on ? 1 : 0), 'Der Taster im Wohnzimmer schaltet das Licht ' + (on ? 'ein.' : 'aus.'));
        later(350, function () { lamp(on); });
      },
      zu: function () { say('1.1.30 → 3/2/0  FF', 'Der Taster schickt den Rollladen nach unten.'); later(700, function () { blind('FF', 'Der Rollladen meldet: ganz unten.'); }); },
      auf: function () { say('1.1.30 → 3/2/0  00', 'Der Taster schickt den Rollladen nach oben.'); later(700, function () { blind('00', 'Der Rollladen meldet: ganz oben.'); }); },
      szene: function () { say('1.1.30 → Szene  00', 'Jemand hat die Szene „Abend“ gedrückt.'); later(350, function () { lamp(true); }); later(900, function () { blind('B3', 'Der Rollladen meldet: 70 Prozent unten.'); }); }
    };
    all('[data-taste]', bus).forEach(function (b) { b.addEventListener('click', keys[b.dataset.taste]); });
  }
})();
