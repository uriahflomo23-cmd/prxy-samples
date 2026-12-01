// PRXY Designs sample form. system.js checks the fields first (and stops the submit when one fails);
// when they pass, this stops the browser too, so nothing is ever sent, and the status line says what the
// owner's real site would do. The fields have no names, so even a submit without script carries nothing.
// Demo only: for trades with a sample owner dashboard, the request is also kept in this browser
// (localStorage on this same site) so the dashboard demo can show it arriving. Nothing leaves the browser.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
document.querySelectorAll('form[data-sample-form]').forEach(form => {
  form.addEventListener('submit', e => {
    if (e.defaultPrevented) return;
    e.preventDefault();
    const status = form.querySelector('[data-form-status]');
    const msg = 'This is a sample. On your real site, this goes straight to your phone.';
    const trade = form.dataset.trade || '';
    const slug = (location.pathname.split('/').filter(Boolean).slice(-1)[0] || '').replace(/\.html$/, '') === 'index'
      ? location.pathname.split('/').filter(Boolean).slice(-2)[0] : location.pathname.split('/').filter(Boolean).slice(-1)[0];
    if (!trade || !slug || !/^[a-z0-9-]+$/.test(slug)) { if (status) status.textContent = msg; return; }
    const v = id => (form.querySelector('#' + id) || {}).value || '';
    const pad = n => String(n).padStart(2, '0'), d = new Date();
    const b = { id: 'B' + d.getTime().toString(36), kind: 'request', service: '', createdAt: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()),
      name: v('f-name').trim().slice(0, 60), phone: v('f-phone').trim().slice(0, 24), notes: v('f-need').trim().slice(0, 500) };
    try { const k = 'prxy-cc-' + slug + '-inbox', box = JSON.parse(localStorage.getItem(k) || '[]'); box.push(b); localStorage.setItem(k, JSON.stringify(box.slice(-20))); } catch (err) { /* private mode */ }
    const q = new URLSearchParams({ biz: form.dataset.biz || '', city: form.dataset.city || '', site: slug });
    if (trade !== 'roofing') q.set('trade', trade);
    if (status) status.innerHTML = esc(msg) + ' <a href="../demo/dashboard/?' + q + '#/booking/' + b.id + '">(Demo) See it arrive in the owner\'s dashboard &rarr;</a>';
    form.querySelectorAll('input, textarea').forEach(i => { i.value = ''; });
  });
});
