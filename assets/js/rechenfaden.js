// The example on /rechenfaden/: four numbers to drag, three that follow, and
// the threads between the cards. The cards say themselves where their values
// come from (data-from), so the threads need no list of their own.
(function () {
  var demo = document.querySelector('.rf-demo');
  if (!demo) return;
  var svg = demo.querySelector('.rf-threads');
  var knots = demo.querySelector('.rf-threads--knots');
  var values = {};
  var plain = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
  var money = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function put(id, value, format) {
    var out = demo.querySelector('[data-out="' + id + '"]');
    var text = format.format(value);
    if (out.textContent !== text) out.textContent = text;
  }
  function calculate() {
    demo.querySelectorAll('[data-in]').forEach(function (input) {
      values[input.dataset.in] = Number(input.value);
      put(input.dataset.in, values[input.dataset.in], input.dataset.in === 'preis' ? money : plain);
    });
    // Rounded first: 0.1 steps leave tails like 35.00000000000001, and
    // rounding up would then buy a bucket too many.
    var wall = Math.round((values.laenge + values.breite) * 2 * values.hoehe * 100) / 100;
    var buckets = Math.ceil(Math.round(wall * 2 / 35 * 1e6) / 1e6);
    put('wand', wall, plain);
    put('eimer', buckets, plain);
    put('farbe', buckets * values.preis, money);
  }

  function draw() {
    var box = demo.getBoundingClientRect();
    // The threads run behind the cards, their knots sit on the edge in front.
    [svg, knots].forEach(function (layer) {
      layer.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
      layer.textContent = '';
    });
    demo.querySelectorAll('[data-from]').forEach(function (card) {
      var to = card.getBoundingClientRect();
      var names = card.dataset.from.split(' ');
      names.forEach(function (name, i) {
        var from = demo.querySelector('[data-card="' + name + '"]').getBoundingClientRect();
        var beside = Math.abs(from.top - to.top) < 4;
        var x1 = (beside ? from.right : from.left + from.width / 2) - box.left;
        var y1 = (beside ? from.top + from.height / 2 : from.bottom) - box.top;
        var x2 = beside ? to.left - box.left : to.left - box.left + to.width * (i + 1) / (names.length + 1);
        var y2 = (beside ? to.top + to.height / 2 : to.top) - box.top;
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M' + x1 + ' ' + y1 + (beside
          ? 'C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' '
          : 'C' + x1 + ' ' + my + ' ' + x2 + ' ' + my + ' ') + x2 + ' ' + y2);
        path.dataset.from = name;
        path.dataset.to = card.dataset.card;
        svg.appendChild(path);
        var knot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        knot.setAttribute('cx', x1); knot.setAttribute('cy', y1); knot.setAttribute('r', 4);
        knots.appendChild(knot);
      });
    });
  }

  // While a number is dragged, the threads it runs along light up.
  function light(id) {
    var on = [id];
    svg.querySelectorAll('path').forEach(function (path) {
      var lit = on.indexOf(path.dataset.from) >= 0;
      if (lit) on.push(path.dataset.to);
      path.classList.toggle('is-on', lit);
    });
  }

  demo.addEventListener('input', function (event) {
    calculate();
    light(event.target.dataset.in);
  });
  demo.addEventListener('change', function () { light(''); });
  calculate();
  draw();
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(demo);
  if (document.fonts) document.fonts.ready.then(draw);
})();

// The threads of the page itself: from every card to the next one.
(function () {
  var svg = document.querySelector('.grosse-faeden');
  if (!svg) return;
  var ns = 'http://www.w3.org/2000/svg';
  function draw() {
    var box = svg.getBoundingClientRect(), before = null;
    svg.textContent = '';
    document.querySelectorAll('[data-karte]').forEach(function (card) {
      var b = card.getBoundingClientRect(), x = b.left - box.left + b.width / 2;
      if (before) {
        var y = b.top - box.top, bend = (y - before.y) * 0.6, path = document.createElementNS(ns, 'path');
        path.setAttribute('d', 'M' + before.x + ' ' + before.y + 'C' + before.x + ' ' + (before.y + bend) + ' ' + x + ' ' + (y - bend) + ' ' + x + ' ' + y);
        svg.appendChild(path);
        [[before.x, before.y], [x, y]].forEach(function (p) {
          var knot = document.createElementNS(ns, 'circle');
          knot.setAttribute('cx', p[0]); knot.setAttribute('cy', p[1]); knot.setAttribute('r', 6);
          svg.appendChild(knot);
        });
      }
      before = { x: x, y: b.bottom - box.top };
    });
  }
  // The pictures load late and the cards grow with them.
  new ResizeObserver(draw).observe(svg.parentNode);
  draw();
})();
