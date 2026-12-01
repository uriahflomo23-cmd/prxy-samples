/* Page motion that is not the 3D hero: header state, wordmark scroll, chat demo, step rail, card tilt. */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = d.documentElement;
  var top = d.getElementById('topbar');
  var hero = d.querySelector('.hero');
  var rail = d.querySelector('[data-steps]');

  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY || 0;
    if (top) top.classList.toggle('scrolled', y > 24);
    if (hero && !reduce) {
      var r = hero.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      root.style.setProperty('--hp', p.toFixed(4));
    }
    if (rail) {
      var rr = rail.getBoundingClientRect();
      var q = (window.innerHeight * 0.75 - rr.top) / Math.max(1, rr.height);
      rail.style.setProperty('--fill', Math.min(1, Math.max(0, reduce ? 1 : q)).toFixed(4));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  /* Chat demo plays once when it comes into view */
  /* ...and so do the Front Desk steps and example texts */
  d.querySelectorAll('.demo, [data-play]').forEach(function (el) {
    if (reduce || !('IntersectionObserver' in window)) { el.classList.add('play'); return; }
    var io = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { el.classList.add('play'); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
  });

  /* Gentle 3D tilt on price cards (mouse only) */
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    d.querySelectorAll('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect();
        var x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        el.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
        el.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        el.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
  }
})();
