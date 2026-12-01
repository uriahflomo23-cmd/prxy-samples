(function () {
  'use strict';
  window.__prxyReady = true;
  var d = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var yr = d.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* Nav: black pill slides to the hovered link */
  var nav = d.querySelector('.pill-nav');
  if (nav) {
    var slider = nav.querySelector('.slider');
    var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
    var move = function (a) {
      slider.style.width = a.offsetWidth + 'px';
      slider.style.transform = 'translateX(' + (a.offsetLeft) + 'px)';
      slider.style.opacity = '1';
      links.forEach(function (l) { l.classList.toggle('on', l === a); });
    };
    var clear = function () {
      slider.style.opacity = '0';
      links.forEach(function (l) { l.classList.remove('on'); });
    };
    links.forEach(function (a) {
      a.addEventListener('mouseenter', function () { move(a); });
      a.addEventListener('focus', function () { move(a); });
      a.addEventListener('blur', clear);
    });
    nav.addEventListener('mouseleave', clear);
  }

  /* Reveal on scroll */
  var reveals = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* Statement: words fill grey to white as it scrolls through */
  var big = d.querySelector('.statement .big');
  if (big) {
    var text = big.textContent.trim();
    var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var words = text.split(/\s+/);
    big.innerHTML = '<span class="sr">' + esc(text) + '</span><span aria-hidden="true">' +
      words.map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ') + '</span>';
    var spans = big.querySelectorAll('.w');
    if (reduce) {
      spans.forEach(function (s) { s.classList.add('on'); });
    } else {
      var last = -1, ticking = false;
      var paint = function () {
        ticking = false;
        var r = big.getBoundingClientRect();
        var vh = window.innerHeight;
        var p = (vh * 0.82 - r.top) / (r.height + vh * 0.3);
        p = Math.max(0, Math.min(1, p));
        var n = Math.round(p * spans.length);
        if (n === last) return;
        last = n;
        for (var i = 0; i < spans.length; i++) spans[i].classList.toggle('on', i < n);
      };
      var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      paint();
    }
  }

  /* Mobile sticky bar: shows after the hero, hides at the form */
  var stick = d.getElementById('stick');
  var hero = d.querySelector('.hero');
  var start = d.getElementById('start');
  if (stick && hero && start && 'IntersectionObserver' in window) {
    var heroOut = false, formIn = false;
    var sync = function () { stick.classList.toggle('show', heroOut && !formIn); };
    new IntersectionObserver(function (e) { heroOut = !e[0].isIntersecting; sync(); }, { threshold: 0, rootMargin: '-60% 0px 0px 0px' }).observe(hero);
    new IntersectionObserver(function (e) { formIn = e[0].isIntersecting; sync(); }, { threshold: 0 }).observe(start);
  }

  /* Lead form */
  var form = d.getElementById('lead-form');
  if (!form) return;

  /* "Ask about the Front Desk" links tick the box on the form */
  d.querySelectorAll('[data-fd]').forEach(function (a) {
    a.addEventListener('click', function () { if (form.elements.frontDesk) form.elements.frontDesk.checked = true; });
  });
  var status = d.getElementById('form-status');
  var btn = form.querySelector('button[type="submit"]');
  var btnText = btn.querySelector('.btn-text');
  var PHONE_HTML = '<a href="tel:+17634630767">(763) 463-0767</a>';
  var ALERT = '<svg aria-hidden="true"><use href="#i-alert"/></svg>';

  var checks = {
    businessName: function (v) { return v ? '' : 'Please add your business name.'; },
    name: function (v) { return v ? '' : 'Please add your name.'; },
    phone: function (v) { return v.replace(/\D/g, '').length >= 10 ? '' : 'Please add a phone number with area code.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please add a working email.'; },
    trade: function (v) { return v ? '' : 'Tell us what kind of business you run.'; }
  };
  var setErr = function (input, msg) {
    var box = d.getElementById(input.getAttribute('aria-describedby'));
    if (box) box.textContent = msg;
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  };
  Object.keys(checks).forEach(function (k) {
    var input = form.elements[k];
    input.addEventListener('blur', function () { if (input.value.trim() || input.hasAttribute('aria-invalid')) setErr(input, checks[k](input.value.trim())); });
    input.addEventListener('input', function () { if (input.hasAttribute('aria-invalid')) setErr(input, checks[k](input.value.trim())); });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var first = null;
    Object.keys(checks).forEach(function (k) {
      var input = form.elements[k];
      var msg = checks[k](input.value.trim());
      setErr(input, msg);
      if (msg && !first) first = input;
    });
    if (first) { first.focus(); return; }

    var data = {
      businessName: form.elements.businessName.value.trim(),
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      email: form.elements.email.value.trim(),
      trade: form.elements.trade.value.trim(),
      currentWebsite: form.elements.currentWebsite.value.trim(),
      frontDesk: !!(form.elements.frontDesk && form.elements.frontDesk.checked)
    };

    btn.disabled = true;
    btnText.textContent = 'Sending...';
    status.innerHTML = '';

    var send;
    try { send = Promise.resolve(window.submitLead ? window.submitLead(data) : Promise.reject(new Error('submitLead missing'))); }
    catch (err) { send = Promise.reject(err); }

    send.then(function () {
      status.innerHTML = '<div class="box" style="background:rgba(241,239,233,.08);box-shadow:inset 0 0 0 1px rgba(241,239,233,.26)">Thanks. We got your details and will be in touch about your sample site.</div>';
      form.reset();
    }).catch(function () {
      status.innerHTML = '<div class="box">' + ALERT + '<span>We couldn\'t send that just now. Call or text us at ' + PHONE_HTML + '.</span></div>';
    }).then(function () {
      btn.disabled = false;
      btnText.textContent = 'Get my free sample site';
    });
  });
})();
