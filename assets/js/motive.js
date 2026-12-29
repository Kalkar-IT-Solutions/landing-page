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

  // The walk: the profile from its points [km, m], coloured by its slope.
  var walk = find('[data-hoehe]');
  if (walk) {
    var points = JSON.parse(walk.dataset.hoehe), places = JSON.parse(walk.dataset.stellen);
    var length = points[points.length - 1][0], svg = find('svg', walk), input = find('input', walk), me = find('.ich', walk);
    var low = Math.min.apply(null, points.map(function (p) { return p[1]; })), high = Math.max.apply(null, points.map(function (p) { return p[1]; }));
    // Between two points the way eases in and out, so the ridge is round.
    var height = function (km) {
      for (var i = 1; i < points.length - 1 && points[i][0] < km; i++);
      var a = points[i - 1], b = points[i], t = Math.max(0, Math.min(1, (km - a[0]) / (b[0] - a[0])));
      return a[1] + (b[1] - a[1]) * (t * t * (3 - 2 * t));
    };
    var slope = function (km) { return (height(Math.min(length, km + 0.05)) - height(Math.max(0, km - 0.05))) / 100 * 100; };
    var y = function (m) { return 280 - (m - low) / (high - low) * 240; };
    var tone = function (s) { s = Math.abs(s); return s > 28 ? 'rot' : s > 15 ? 'orange' : 'gruen'; };
    var ns = 'http://www.w3.org/2000/svg', n = 240, step = length / n;
    for (var i = 0; i < n; i++) {
      var a = i * step, b = (i + 1) * step, p = document.createElementNS(ns, 'path');
      var x1 = a / length * 1200, x2 = b / length * 1200 + 0.6;
      p.setAttribute('d', 'M' + x1 + ' ' + y(height(a)) + 'L' + x2 + ' ' + y(height(b)) + 'V300H' + x1 + 'z');
      p.setAttribute('class', tone(slope((a + b) / 2)));
      svg.appendChild(p);
    }
    var number = function (v, d) { return v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }); };
    var go = function () {
      var part = input.value / 1000, km = part * length, m = height(km);
      me.style.left = part * 100 + '%';
      me.style.top = svg.offsetTop + y(m) / 300 * svg.clientHeight + 'px';
      find('[data-km]', walk).textContent = number(km, 1);
      find('[data-hm]', walk).textContent = number(m, 0);
      find('[data-grad]', walk).textContent = number(slope(km), 0);
      var here = places.filter(function (s) { return s.ab <= km; }).pop();
      find('[data-was]', walk).textContent = here.text;
      input.setAttribute('aria-valuetext', number(km, 1) + ' Kilometer, ' + number(m, 0) + ' Meter hoch. ' + here.text);
    };
    input.addEventListener('input', go);
    addEventListener('resize', go);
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
