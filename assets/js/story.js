/* Scroll story: the call travels from the roof to the calendar. Scroll position drives every piece. */
(function () {
  'use strict';
  var sec = document.getElementById('story');
  if (!sec) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (s) { return sec.querySelector(s); };
  var qa = function (s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); };
  var art = q('.story-art'), orb = q('.st-orb'), pill = q('.st-pill'), wave = q('.st-wave'), phone = q('.st-phone'),
    note = q('.st-note'), cal = q('.st-cal'), count = q('.st-count'), countN = q('[data-count]'), target = q('[data-target]');
  var fades = { sky: q('.st-sky'), roof: q('.st-roof'), time: q('.st-time') };
  var bubs = qa('.st-bub'), jobs = qa('[data-job]'), steps = qa('.story-steps li'), bars = qa('.story-bar i');

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function show(el, o) { el.style.opacity = o.toFixed(3); el.style.visibility = o < 0.01 ? 'hidden' : 'visible'; }

  if (reduce) {
    sec.classList.add('static');
    target.classList.add('filled');
    jobs.forEach(function (j) { j.classList.add('on'); });
    countN.textContent = String(jobs.length + 1);
    return;
  }

  var last = -1, ticking = false;
  function frame() {
    ticking = false;
    var r = sec.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -vh || r.top > vh * 2) return;
    var p = clamp(-r.top / Math.max(1, r.height - vh));
    if (Math.abs(p - last) < 0.0005) return;
    last = p;
    var W = art.clientWidth, H = art.clientHeight;

    // Captions and progress bar
    var idx = Math.min(4, Math.floor(p * 5 + 0.02));
    steps.forEach(function (li, i) { li.classList.toggle('on', i === idx); });
    bars.forEach(function (b, i) { b.style.setProperty('--f', seg(p, i * 0.2, i * 0.2 + 0.2).toFixed(3)); });

    // Scene 1: the roof, phone ringing
    var s1out = seg(p, 0.16, 0.24);
    show(fades.sky, 1 - s1out * 0.6); show(fades.roof, 1 - s1out); show(fades.time, 1 - s1out);
    sec.classList.toggle('ring', p < 0.2);
    show(pill, 1 - seg(p, 0.15, 0.21));
    pill.style.top = (H * 0.5) + 'px'; pill.style.left = (W * 0.3) + 'px';

    // The call (orb): roof -> top center (AI answers) -> into the text
    var a = ease(seg(p, 0.18, 0.27)), b = ease(seg(p, 0.4, 0.48));
    var x = lerp(W * 0.3, W * 0.5, a), y = lerp(H * 0.34, H * 0.17, a);
    x = lerp(x, W * 0.5, b); y = lerp(y, H * 0.36, b);
    var sc = 1 - b;
    orb.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + Math.max(0.001, sc).toFixed(3) + ')';
    show(orb, sc > 0.02 ? 1 : 0);

    // Scene 2: AI talking
    show(wave, seg(p, 0.21, 0.26) * (1 - seg(p, 0.38, 0.43)));
    bubs.forEach(function (el, i) {
      var o = seg(p, 0.24 + i * 0.045, 0.28 + i * 0.045) * (1 - seg(p, 0.39, 0.44));
      show(el, o); el.style.transform = 'translateY(' + ((1 - o) * 14).toFixed(1) + 'px)';
    });

    // Scene 3: the text lands on the phone
    var ph = seg(p, 0.41, 0.47) * (1 - seg(p, 0.6, 0.66));
    show(phone, ph); phone.style.transform = 'translateY(' + ((1 - seg(p, 0.41, 0.48)) * 40).toFixed(1) + 'px)';
    var noteIn = ease(seg(p, 0.45, 0.52));
    var nx = 0, ny = lerp(H * 0.42, H * 0.34, noteIn), nsx = 1, no = noteIn;

    // Scene 4: the text drops into Tuesday 9 AM
    show(cal, seg(p, 0.58, 0.65));
    var zoomOut = ease(seg(p, 0.82, 0.95));
    cal.style.transform = 'scale(' + (lerp(1.06, 1, seg(p, 0.58, 0.68)) * lerp(1, 0.94, zoomOut)).toFixed(4) + ')';
    var fly = ease(seg(p, 0.64, 0.74));
    if (fly > 0) {
      var ar = art.getBoundingClientRect(), tr = target.getBoundingClientRect();
      var tx = tr.left - ar.left + tr.width / 2 - W / 2, ty = tr.top - ar.top + tr.height / 2 - note.offsetHeight / 2;
      nx = lerp(0, tx, fly); ny = lerp(ny, ty, fly);
      nsx = lerp(1, tr.width / note.offsetWidth, fly);
      no = 1 - seg(p, 0.73, 0.76);
    }
    note.style.transform = 'translate(' + nx.toFixed(1) + 'px,' + ny.toFixed(1) + 'px) scale(' + nsx.toFixed(3) + ')';
    show(note, no);
    target.classList.toggle('filled', p > 0.735);

    // Scene 5: the week fills up
    var on = 0;
    jobs.forEach(function (j, i) { var v = p > 0.8 + i * 0.018; j.classList.toggle('on', v); if (v) on++; });
    show(count, seg(p, 0.74, 0.78));
    countN.textContent = String(1 + on);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { last = -1; onScroll(); });
  frame();
})();
