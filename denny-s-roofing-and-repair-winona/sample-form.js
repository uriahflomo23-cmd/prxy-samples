// PRXY Designs sample form. system.js checks the fields first (and stops the submit when one fails);
// when they pass, this stops the browser too, so nothing is ever sent, and the status line says what the
// owner's real site would do. The fields have no names, so even a submit without script carries nothing.
// It also adds a "pick a day and time" calendar to the form, so the customer books a real slot, the same
// way the AI receptionist does on the phone.
// Demo only: for trades with a sample owner dashboard, the booking is also kept in this browser
// (localStorage on this same site) so the dashboard demo shows it on its calendar. Nothing leaves the browser.
(() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const TIMES = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
  const hm = t => { const h = +t.slice(0, 2); return (h % 12 || 12) + (t.slice(3) === '00' ? '' : ':' + t.slice(3)) + (h < 12 ? ' AM' : ' PM'); };

  if (!document.getElementById('prxy-cal-css')) {
    const st = document.createElement('style'); st.id = 'prxy-cal-css';
    st.textContent = `.pcal{border:0;padding:0;margin:4px 0 6px;display:grid;gap:10px;grid-column:1/-1;min-width:0}
.pcal legend{font-size:.85em;font-weight:600;margin-bottom:8px;padding:0}
.pcal__row{display:flex;flex-wrap:wrap;gap:8px;padding:2px}
.pcal button{flex:0 0 auto;font:inherit;font-size:.85em;color:inherit;background:transparent;border:1px solid rgba(127,127,127,.45);border-radius:12px;padding:9px 12px;cursor:pointer;line-height:1.2;text-align:center;min-width:64px}
.pcal button small{display:block;opacity:.65;font-size:.8em}
.pcal button[aria-pressed=true]{outline:2px solid currentColor;outline-offset:1px;font-weight:700;border-color:currentColor}
.pcal button:disabled{opacity:.3;cursor:not-allowed;text-decoration:line-through}
.pcal__pick{font-size:.85em;opacity:.8;min-height:1.3em}`;
    document.head.appendChild(st);
  }

  function addCalendar(form) {
    if (form.querySelector('.pcal')) return;
    const fs = document.createElement('fieldset'); fs.className = 'pcal';
    fs.innerHTML = '<legend>Pick a day and time</legend><div class="pcal__row" data-days role="group" aria-label="Day"></div><div class="pcal__row" data-times role="group" aria-label="Time"></div><p class="pcal__pick" data-pick aria-live="polite">No time picked yet.</p>';
    const btn = form.querySelector('button[type=submit], button:not([type])');
    form.insertBefore(fs, btn || null);
    const days = fs.querySelector('[data-days]'), times = fs.querySelector('[data-times]'), pick = fs.querySelector('[data-pick]');
    const now = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      if (d.getDay() === 0) continue; // closed Sundays in the sample
      const b = document.createElement('button'); b.type = 'button'; b.dataset.date = dkey(d); b.setAttribute('aria-pressed', 'false');
      b.innerHTML = (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' })) + '<small>' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + '</small>';
      days.appendChild(b);
    }
    TIMES.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.dataset.time = t; b.setAttribute('aria-pressed', 'false'); b.textContent = hm(t); times.appendChild(b); });
    const sel = { date: '', time: '' };
    function paint() {
      const isToday = sel.date === dkey(now);
      times.querySelectorAll('button').forEach(b => { b.disabled = isToday && +b.dataset.time.slice(0, 2) <= now.getHours(); if (b.disabled && sel.time === b.dataset.time) sel.time = ''; b.setAttribute('aria-pressed', String(b.dataset.time === sel.time)); });
      days.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.date === sel.date)));
      pick.textContent = sel.date && sel.time ? 'Booked for ' + new Date(sel.date + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ' at ' + hm(sel.time) + '.' : sel.date ? 'Now pick a time.' : 'No time picked yet.';
      form.dataset.date = sel.date; form.dataset.time = sel.date && sel.time ? sel.time : '';
    }
    days.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sel.date = b.dataset.date; paint(); } });
    times.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { if (!sel.date) sel.date = days.querySelector('button').dataset.date; sel.time = b.dataset.time; paint(); } });
    form.addEventListener('reset-cal', () => { sel.date = ''; sel.time = ''; paint(); });
    form.addEventListener('pick-slot', e => { sel.date = e.detail.date; sel.time = e.detail.time; paint(); });
    paint();
  }

  // The soonest open time (next full hour at least 2 hours out, 8 AM-4 PM, closed Sundays).
  function nextSlot() {
    const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 2);
    for (let i = 0; i < 400; i++) {
      if (d.getDay() !== 0 && d.getHours() >= 8 && d.getHours() <= 16) return { date: dkey(d), time: pad(d.getHours()) + ':00', d: new Date(d) };
      d.setHours(d.getHours() + 1);
    }
    return null;
  }
  const dayWord = d => { const t = new Date(); t.setHours(0, 0, 0, 0); const x = new Date(d); x.setHours(0, 0, 0, 0); const n = Math.round((x - t) / 864e5);
    return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : x.toLocaleDateString('en-US', { weekday: 'long' }); };

  document.querySelectorAll('form[data-sample-form]').forEach(form => {
    addCalendar(form);
    // Show the next open time on the phone action bar: one tap books it (the customer just adds name and phone).
    const ns = nextSlot(), bar = document.querySelector('.actionbar a[href="#quote"]');
    if (ns && bar && !bar.dataset.slot) {
      bar.dataset.slot = '1';
      bar.innerHTML = '<span style="display:grid;line-height:1.15;text-align:center"><small style="font-size:12px;opacity:.75;font-weight:500">Next open</small>' + esc(dayWord(ns.d) + ' ' + hm(ns.time)) + '</span>';
      bar.setAttribute('aria-label', 'Book the next open time: ' + dayWord(ns.d) + ' at ' + hm(ns.time));
      bar.addEventListener('click', () => { form.dispatchEvent(new CustomEvent('pick-slot', { detail: ns })); setTimeout(() => { const n = form.querySelector('#f-name'); if (n) n.focus({ preventScroll: true }); }, 600); });
    }
    form.addEventListener('submit', e => {
      if (e.defaultPrevented) return;
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const status = form.querySelector('[data-form-status]');
      const date = form.dataset.date || '', time = form.dataset.time || '';
      if (!date || !time) { if (status) status.textContent = 'Pick a day and a time first.'; const f = form.querySelector('.pcal button'); if (f) f.focus(); return; }
      const when = new Date(date + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) + ' at ' + hm(time);
      const msg = 'Booked for ' + when + '. This is a sample. On your real site, it goes on your calendar and the customer gets a confirmation text.';
      const trade = form.dataset.trade || '';
      const parts = location.pathname.split('/').filter(Boolean);
      const slug = /^index(\.html)?$/.test(parts[parts.length - 1] || '') ? parts[parts.length - 2] : parts[parts.length - 1];
      if (!trade || !slug || !/^[a-z0-9-]+$/.test(slug)) { if (status) status.textContent = msg; return; }
      const v = id => (form.querySelector('#' + id) || {}).value || '';
      const d = new Date();
      const b = { id: 'B' + d.getTime().toString(36), kind: 'booking', service: '', date, time,
        createdAt: dkey(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()),
        name: v('f-name').trim().slice(0, 60), phone: v('f-phone').trim().slice(0, 24), notes: v('f-need').trim().slice(0, 500) };
      try { const k = 'prxy-cc-' + slug + '-inbox', box = JSON.parse(localStorage.getItem(k) || '[]'); box.push(b); localStorage.setItem(k, JSON.stringify(box.slice(-20))); } catch (err) { /* private mode */ }
      const q = new URLSearchParams({ biz: form.dataset.biz || '', city: form.dataset.city || '', site: slug });
      if (trade !== 'roofing') q.set('trade', trade);
      if (status) status.innerHTML = esc(msg) + ' <a href="../demo/dashboard/?' + q + '#/booking/' + b.id + '">(Demo) See it on the owner\'s calendar &rarr;</a>';
      form.querySelectorAll('input, textarea').forEach(i => { i.value = ''; });
      form.dispatchEvent(new Event('reset-cal'));
    });
  });
})();
