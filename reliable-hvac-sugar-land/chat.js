// Sample AI chat for PRXY Designs demo sites.
// Shows how the real site's chat greets a visitor, asks what they need and takes their name and number.
// This is a sample: nothing typed here leaves the page.
(() => {
  const me = document.currentScript;
  const biz = me?.dataset.business || 'this business';
  const niche = (me?.dataset.niche || 'service').toLowerCase();
  const phone = me?.dataset.phone || '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = `
  .pc-btn{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;gap:10px;
    padding:12px 18px 12px 14px;border:0;border-radius:999px;background:var(--accent,#8a5a14);color:var(--accent-ink,#fff);font:600 15px/1.2 inherit;font-family:inherit;
    box-shadow:0 10px 30px rgba(0,0,0,.18);cursor:pointer;transition:transform .15s ease}
  .pc-btn{transition:opacity .2s,transform .2s}.pc-btn.pc-away{opacity:0;transform:translateY(12px);pointer-events:none}.pc-btn:hover{transform:translateY(-2px)}.pc-btn:active{transform:translateY(0) scale(.98)}
  .pc-btn:focus-visible,.pc-panel button:focus-visible,.pc-panel input:focus-visible{outline:2px solid var(--ink,#222);outline-offset:2px}
  .pc-dot{width:9px;height:9px;border-radius:50%;background:#3fcf8a;box-shadow:0 0 0 3px rgba(63,207,138,.25)}
  .pc-panel{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(max(16px,env(safe-area-inset-bottom,0px)) + 64px);z-index:61;width:min(370px,calc(100vw - 32px));
    max-height:min(560px,calc(100vh - 110px));display:flex;flex-direction:column;background:var(--bg,#fbf8f2);color:var(--ink,#222);
    border:1px solid rgba(0,0,0,.1);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.22);overflow:hidden;font-family:inherit}
  .pc-panel[hidden]{display:none}
  .pc-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:var(--surface,#f1ebe0);border-bottom:1px solid rgba(0,0,0,.08)}
  .pc-head b{font-size:15px;display:block}.pc-head small{font-size:12.5px;color:var(--muted,#666)}
  .pc-x{margin-left:auto;border:0;background:none;color:inherit;font-size:22px;line-height:1;cursor:pointer;width:44px;height:44px;border-radius:10px}
  .pc-log{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:10px;font-size:15px;line-height:1.45}
  .pc-m{max-width:85%;padding:10px 13px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}
  .pc-bot{align-self:flex-start;background:var(--surface,#f1ebe0);border-bottom-left-radius:4px}
  .pc-you{align-self:flex-end;background:var(--accent,#8a5a14);color:var(--accent-ink,#fff);border-bottom-right-radius:4px}
  .pc-typing{align-self:flex-start;color:var(--muted,#666);font-size:13px}
  .pc-form{display:flex;gap:8px;padding:12px;border-top:1px solid rgba(0,0,0,.08)}
  .pc-form input{flex:1;min-width:0;font:inherit;font-size:16px;padding:11px 12px;border:1px solid rgba(0,0,0,.18);border-radius:10px;background:#fff;color:#222}
  .pc-form button{border:0;border-radius:10px;padding:0 16px;min-height:44px;background:var(--accent,#8a5a14);color:var(--accent-ink,#fff);font:600 15px inherit;font-family:inherit;cursor:pointer}
  .pc-note{padding:0 14px 12px;font-size:12px;color:var(--muted,#666)}
  @media (max-width:520px){.pc-panel{right:8px;left:8px;width:auto;bottom:calc(max(8px,env(safe-area-inset-bottom,0px)) + 64px)}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);

  const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };

  const btn = el('button', 'pc-btn'); btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'pc-panel');
  btn.append(el('span', 'pc-dot'), el('span', null, 'Chat with us'));

  const panel = el('div', 'pc-panel'); panel.id = 'pc-panel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', `Chat with ${biz}`);
  const head = el('div', 'pc-head'); const who = el('div');
  who.append(el('b', null, biz), el('small', null, 'Replies right away, day or night'));
  const x = el('button', 'pc-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close chat');
  head.append(who, x);
  const log = el('div', 'pc-log'); log.setAttribute('aria-live', 'polite');
  const form = el('form', 'pc-form');
  const lab = el('label', null); lab.htmlFor = 'pc-in'; lab.textContent = 'Your message'; lab.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
  const input = el('input'); input.id = 'pc-in'; input.autocomplete = 'off'; input.placeholder = 'Type here';
  const send = el('button', null, 'Send'); send.type = 'submit';
  form.append(lab, input, send);
  const note = el('p', 'pc-note', 'Sample chat made by PRXY Designs. Nothing you type is sent.');
  panel.append(head, log, form, note);
  document.body.append(panel, btn);
  // Step aside while a form's send button is on screen, so it never covers it (phones).
  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); btn.classList.toggle('pc-away', seen.size > 0 && panel.hidden); }, { rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('form:not(.pc-form) [type=submit], form:not(.pc-form) button:not([type=button])').forEach(b => io.observe(b));
  }

  const say = (who, text) => { const m = el('div', 'pc-m ' + (who === 'bot' ? 'pc-bot' : 'pc-you'), text); log.append(m); log.scrollTop = log.scrollHeight; };
  const bot = (text) => new Promise(res => {
    const t = el('div', 'pc-typing', `${biz} is typing…`); log.append(t); log.scrollTop = log.scrollHeight;
    setTimeout(() => { t.remove(); say('bot', text); res(); }, reduce ? 0 : 700);
  });

  let step = 0, need = '', name = '';
  const start = async () => {
    if (step) return; step = 1;
    await bot(`Hi! Thanks for reaching out to ${biz}. What can we help you with today?`);
  };
  const open = (o) => { panel.hidden = !o; btn.setAttribute('aria-expanded', String(o)); if (o) { start(); setTimeout(() => input.focus(), 50); } else btn.focus(); };
  btn.addEventListener('click', () => open(panel.hidden));
  x.addEventListener('click', () => open(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) open(false); });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const v = input.value.trim(); if (!v || step === 0 || step > 3) return;
    input.value = ''; say('you', v);
    if (step === 1) { need = v; step = 2; await bot(`Got it, we can help with that. What's your name?`); input.autocomplete = 'name'; }
    else if (step === 2) { name = v.split(' ')[0]; step = 3; await bot(`Thanks, ${name}. What's the best phone number to reach you?`); input.type = 'tel'; input.autocomplete = 'tel'; }
    else if (step === 3) {
      step = 4; input.disabled = true; send.disabled = true;
      await bot(`Perfect. On the real site, ${biz} gets your request right away and calls you back.${phone ? ` In a hurry? Call ${phone}.` : ''}`);
      await bot(`(This is a sample by PRXY Designs, so nothing was sent.)`);
    }
  });
})();
