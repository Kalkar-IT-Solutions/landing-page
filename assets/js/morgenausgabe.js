// The play on /morgenausgabe/: papers into the mailbox, flag up, the app
// rises behind it (morgenausgabe.css). Here only the start, the replay and
// the screens the phone shows in turn. html.ma-js is set in the head unless
// reduced motion is asked for; without it nothing moves.
(function () {
  var stage = document.querySelector('.ma-stage');
  if (!stage || !document.documentElement.classList.contains('ma-js')) return;
  var slides = stage.querySelectorAll('.ma-slide');
  var phone = stage.querySelector('.ma-phone');
  var replay = stage.querySelector('.ma-replay');
  var current = 0, timer = 0;

  function show(i) {
    current = i;
    slides.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
  }
  // One screen after the other while the page is in view.
  function cycle() {
    clearInterval(timer);
    if (slides.length < 2) return;
    timer = setInterval(function () {
      if (!document.hidden) show((current + 1) % slides.length);
    }, 5000);
  }
  function play() {
    clearInterval(timer);
    show(0);
    stage.classList.remove('is-play');
    void stage.offsetWidth; // restart the animations
    stage.classList.add('is-play');
  }

  phone.addEventListener('animationend', function (e) {
    if (e.target !== phone) return;
    replay.hidden = false;
    cycle();
  });
  replay.addEventListener('click', play);
  stage.querySelector('.ma-box').addEventListener('click', play);
  requestAnimationFrame(play);
})();
