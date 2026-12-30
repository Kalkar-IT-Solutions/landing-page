// Kalkar Kompakt: a bin says what it knows, the sun goes along with the reader
// and sets behind the Rhine, and the windows of the lane come on.
(function () {
  var find = function (sel, from) { return (from || document).querySelector(sel); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var row = find('[data-reihe]'), bins = [].slice.call(row.querySelectorAll('.figuren button'));
  bins.forEach(function (b) {
    b.addEventListener('click', function () {
      bins.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      find('.sagt strong', row).textContent = b.dataset.name;
      find('.sagt span', row).textContent = b.dataset.text;
    });
  });

  var day = find('[data-lauf]'), sun = find('.sonne', day), water = find('.fluss', day), wanted = false;
  var place = function () {
    wanted = false;
    var box = day.getBoundingClientRect(), W = box.width, size = sun.offsetWidth;
    var from = size * 0.75, to = water.getBoundingClientRect().top - box.top;
    // In the middle of the window, until the far bank is there; then it sinks.
    var eye = innerHeight * 0.5 - box.top, t = Math.max(0, Math.min(1, (eye - innerHeight * 0.5) / (to - innerHeight * 0.5)));
    if (still) t = 1;
    var y = from + (to - size * 0.22 - from) * t + (still ? 0 : Math.max(0, Math.min(size, (eye - to) * 0.5)));
    sun.style.transform = 'translate(' + (W * (0.86 - 0.56 * t)).toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    sun.style.backgroundColor = 'color-mix(in srgb, #ffc46b ' + Math.round(t * t * 100) + '%, #fff3d6)';
  };
  var ask = function () { if (!wanted) { wanted = true; requestAnimationFrame(place); } };
  day.classList.add('laeuft');
  place();
  if (!still) addEventListener('scroll', ask, { passive: true });
  new ResizeObserver(ask).observe(day);

  var lane = find('[data-gasse]');
  if (!still && 'IntersectionObserver' in window) {
    lane.classList.add('dunkel');
    new IntersectionObserver(function (seen, me) {
      if (!seen[0].isIntersecting) return;
      lane.classList.remove('dunkel'); me.disconnect();
    }, { threshold: 0.35 }).observe(lane);
  }
})();
