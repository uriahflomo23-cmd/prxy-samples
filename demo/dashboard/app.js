function demoEmail(role) { const m = NL.TEAM[role === 'owner' ? 0 : 1]; return m.name.split(' ')[0].toLowerCase() + (NL.SHORT === 'Northline' ? '@northline.example' : '@example.com'); }
/* PRXY Command Center: clickable sales demo. No server; state lives in localStorage. */
(function () {
  'use strict';
  const NL = window.NL;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ico = (id, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const moneyK = n => n >= 1000 ? '$' + (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'k' : money(n);
  const pl = (n, w, p) => n + ' ' + (n === 1 ? w : (p || w + 's'));
  const P = NL.parse, now = () => NL.now(), today = () => NL.midnight(), dkey = NL.dkey;
  const first = n => String(n).split(' ')[0];
  const DAY = 864e5;

  /* ---------- formatting ---------- */
  const daysFromToday = d => Math.round((new Date(d).setHours(0, 0, 0, 0) - today()) / DAY);
  function dayLabel(d, long) {
    const n = daysFromToday(d);
    if (n === 0) return 'Today'; if (n === -1) return 'Yesterday'; if (n === 1) return 'Tomorrow';
    return d.toLocaleDateString('en-US', long ? { weekday: 'long', month: 'short', day: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric' });
  }
  const clock = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const hm = s => clock(P('2000-01-01T' + s));
  const when = s => { const d = P(s); return dayLabel(d) + ', ' + clock(d); };
  function ago(s) {
    const d = P(s), m = (now() - d) / 6e4;
    if (m < 1) return 'just now';
    if (m < 60) return Math.round(m) + ' min ago';
    if (daysFromToday(d) === 0) return Math.round(m / 60) + ' h ago';
    if (daysFromToday(d) === -1) return 'yesterday';
    return Math.round(-daysFromToday(d)) + ' days ago';
  }
  const dur = s => Math.floor(s / 60) + ':' + NL.pad(s % 60);

  /* ---------- state ---------- */
  let S;
  const ui = { stage: 'new', move: null, callFilter: 'all', weekOff: 0, day: null, jobsView: 'week', invFilter: 'all', invMore: false, channel: 'crew', attach: null, attachOpen: false, compose: null, thinking: false, fresh: null };
  function load() {
    try { S = JSON.parse(localStorage.getItem(NL.KEY)); } catch (e) { S = null; }
    if (!S || S.v !== 1 || !Array.isArray(S.leads)) S = NL.seed();
    const delta = Math.round((today() - P(S.anchor)) / DAY);
    if (delta > 0) { NL.shift(S, delta); S.anchor = dkey(today()); }
    S.done = S.done || {};
    S.goals = S.goals || null;
    S.plan = S.plan || { invited: [], booked: [] };
    importInbox(false);
    save();
  }
  function save() { try { localStorage.setItem(NL.KEY, JSON.stringify(S)); } catch (e) { /* private mode: demo still works in memory */ } }

  /* ---------- queries (shared with the AI assistant) ---------- */
  const Q = {
    get S() { return S; },
    lead: id => S.leads.find(l => l.id === id),
    job: id => S.jobs.find(j => j.id === id),
    call: id => S.calls.find(c => c.id === id),
    inv: id => S.invoices.find(i => i.id === id),
    person: id => NL.TEAM.find(t => t.id === id) || NL.TEAM[0],
    daysAgo: n => NL.addDays(today(), -n),
    sum: a => a.reduce((s, i) => s + i.amount, 0),
    leadsWeek: () => S.leads.filter(l => P(l.created) >= Q.daysAgo(6)),
    leadsPrevWeek: () => S.leads.filter(l => { const d = P(l.created); return d >= Q.daysAgo(13) && d < Q.daysAgo(6); }),
    callsWeek: () => S.calls.filter(c => P(c.at) >= Q.daysAgo(6)),
    paid: () => S.invoices.filter(i => i.paidAt),
    paidIn: (y, m) => Q.paid().filter(i => { const d = P(i.paidAt); return d.getFullYear() === y && d.getMonth() === m; }),
    months(n) {
      const t = today(), out = [];
      for (let k = n - 1; k >= 0; k--) {
        const d = new Date(t.getFullYear(), t.getMonth() - k, 1), list = Q.paidIn(d.getFullYear(), d.getMonth());
        out.push({ y: d.getFullYear(), m: d.getMonth(), label: d.toLocaleDateString('en-US', { month: 'short' }), long: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), total: Q.sum(list), count: list.length, current: k === 0 });
      }
      return out;
    },
    unpaid: () => S.invoices.filter(i => !i.paidAt).sort((a, b) => a.due < b.due ? -1 : 1),
    overdue: () => Q.unpaid().filter(i => P(i.due) < today()),
    daysLate: i => Math.round((today() - P(i.due)) / DAY),
    avgJob() {
      const t = today(), since = new Date(t.getFullYear(), t.getMonth() - 5, 1);
      const l = Q.paid().filter(i => i.kind !== 'deposit' && P(i.paidAt) >= since);
      return { avg: l.length ? Q.sum(l) / l.length : 0, n: l.length };
    },
    sources(days = 30) {
      const since = Q.daysAgo(days - 1), c = {};
      Object.keys(NL.SOURCES).forEach(k => c[k] = 0);
      S.leads.filter(l => P(l.created) >= since).forEach(l => c[l.source] = (c[l.source] || 0) + 1);
      return Object.entries(c).map(([k, v]) => ({ key: k, label: NL.SOURCES[k], value: v })).sort((a, b) => b.value - a.value);
    },
    jobTypes() {
      const t = today(), since = new Date(t.getFullYear(), t.getMonth() - 5, 1), c = {};
      Q.paid().filter(i => P(i.paidAt) >= since).forEach(i => { c[i.type] = c[i.type] || { label: i.type, value: 0, n: 0 }; c[i.type].value += i.amount; c[i.type].n++; });
      return Object.values(c).sort((a, b) => b.value - a.value);
    },
    jobsOn: (key, who) => S.jobs.filter(j => j.date === key && (!who || j.crew.includes(who))).sort((a, b) => a.start < b.start ? -1 : 1),
    myJobs: () => role() === 'owner' ? S.jobs : S.jobs.filter(j => j.crew.includes(S.session.user)),
    lastTouch(l) { const m = l.timeline.filter(e => !e.auto); return m.length ? m[m.length - 1].at : null; },
    callbacks() {
      const n = now();
      return S.leads.filter(l => ['new', 'contacted', 'quote'].includes(l.stage)).map(l => {
        const touch = Q.lastTouch(l), hrs = (n - P(touch || l.created)) / 36e5, reasons = [];
        let score = { new: 40, contacted: 18, quote: 12 }[l.stage];
        if (l.hot) { score += 30; reasons.push('marked hot'); }
        score += Math.min(25, l.value / 1000);
        score += Math.min(20, hrs / 6);
        if (l.stage === 'new' && !touch) { score += 25; reasons.push('nobody has called yet'); }
        if (l.stage === 'quote' && l.quoteAt) { const d = Math.round((n - P(l.quoteAt)) / DAY); if (d >= 3) { score += 8; reasons.push(money(l.value) + ' quote waiting ' + d + ' days'); } }
        if (touch && daysFromToday(P(touch)) === 0) score -= 40;
        const call = S.calls.find(c => c.leadId === l.id && c.outcome === 'message' && P(c.at) >= Q.daysAgo(1));
        if (call) { score += 12; reasons.push('left a message ' + ago(call.at)); }
        return { lead: l, score, reasons, hrs };
      }).sort((a, b) => b.score - a.score);
    },
    can, role
  };
  window.NLQ = Q;

  /* ---------- roles ---------- */
  function role() { return S.session && S.session.role; }
  function can(area) {
    if (!S.session) return false;
    if (role() === 'owner') return true;
    if (['today', 'jobs', 'team'].includes(area)) return true;
    return !!({ calls: S.perms.calls, leads: S.perms.leads, revenue: S.perms.revenue, ask: S.perms.ai, ai: S.perms.ai })[area];
  }
  const meP = () => Q.person(S.session.user);

  /* ---------- website bookings (written by the public demo site) ---------- */
  const PKS = NL.PACK || null;
  const SERVICE = PKS ? PKS.service : {
    'Storm damage': ['Storm & hail repair', 4500], 'Leak': ['Leak repair', 900], 'New roof': ['Roof replacement', 15000],
    'Siding or gutters': ['Gutters', 2600], 'Ice dams': ['Ice dam removal', 650]
  };
  function importInbox(notify) {
    let box = [];
    try { box = JSON.parse(localStorage.getItem(NL.INBOX) || '[]'); } catch (e) { box = []; }
    if (!Array.isArray(box)) return null;
    let last = null;
    box.forEach(b => {
      if (!b || !b.id || S.imported.includes(b.id)) return;
      const [type, value] = SERVICE[b.service] || (PKS ? PKS.defaultType : ['Roof inspection', 1500]);
      const visit = PKS ? PKS.visit : 'Free inspection';
      let created = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(b.createdAt || '') ? b.createdAt : NL.stamp(now());
      if (new Date() < now() && P(created) < now()) created = NL.stamp(now()); // early-morning demo clock
      const lid = 'L' + (++S.seq.lead), jid = 'J' + (++S.seq.job);
      const name = String(b.name || 'Website visitor').slice(0, 60), addr = String(b.address || 'Address not given').slice(0, 120);
      const start = /^\d\d:\d\d$/.test(b.time) ? b.time : '10:00';
      const end = NL.pad(Math.min(23, +start.slice(0, 2) + 1)) + start.slice(2);
      const date = /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : dkey(NL.addDays(today(), 1));
      const lead = {
        id: lid, name, phone: String(b.phone || '').slice(0, 24), address: addr, town: '', source: 'form', bookedVia: 'website', bookingId: b.id,
        jobType: type, value, stage: 'new', created, hot: b.service === 'Leak' || b.service === 'Storm damage',
        note: String(b.notes || '').slice(0, 500) || 'No notes.', jobIds: [jid], quoteAt: null,
        timeline: [
          { at: created, type: 'globe', text: b.kind === 'request' ? 'Sent a request on your website: "' + String(b.notes || '').slice(0, 120) + '"' : 'Picked a time and booked a ' + visit.toLowerCase() + ' on your website' + (b.service ? ' (' + b.service + ')' : '') + (b.notes ? ': "' + String(b.notes).slice(0, 120) + '"' : '.'), auto: true },
          { at: created, type: 'booking', text: 'Added to the calendar: ' + dayLabel(P(date + 'T' + start), true) + ' at ' + hm(start) + '.', auto: true },
          { at: created, type: 'text', text: 'Confirmation text sent to the customer automatically.', auto: true },
          { at: created, type: 'notify', text: 'You were texted a summary of this booking.', auto: true }
        ]
      };
      S.leads.unshift(lead);
      S.jobs.push({ id: jid, leadId: lid, customer: name, phone: lead.phone, address: addr, date, start, end, title: visit, type, crew: ['erik'], bookedBy: 'website', bookedAt: created, status: 'scheduled', note: lead.note });
      S.messages.push({ id: 'M' + (++S.seq.msg), channel: 'office', from: 'ai', at: created, text: 'New ' + visit.toLowerCase() + ' booked on the website by ' + name + '.', job: jid });
      S.imported.push(b.id);
      last = lead;
    });
    if (last) {
      save();
      if (notify) { ui.fresh = last.id; toast('New booking from your website: ' + last.name); render(); }
    }
    return last;
  }

  /* ---------- shell: nav, tabs, login ---------- */
  const PAGES = [
    { id: 'today', label: 'Today', icon: 'home' },
    { id: 'leads', label: 'Leads', icon: 'users' },
    { id: 'calls', label: 'Calls', icon: 'phone' },
    { id: 'jobs', label: 'Jobs', crew: 'My jobs', icon: 'cal' },
    { id: 'revenue', label: 'Revenue', icon: 'dollar' },
    { id: 'goals', label: 'Goals', icon: 'target' },
    { id: 'plans', label: 'Plan members', icon: 'reset' },
    { id: 'team', label: 'Team chat', icon: 'chat' },
    { id: 'ask', label: 'Ask AI', icon: 'spark' },
    { id: 'settings', label: 'Settings', icon: 'gear' }
  ];
  const label = p => role() === 'crew' && p.crew ? p.crew : p.label;
  function badge(id, plain) {
    const n = id === 'leads' ? S.leads.filter(l => l.stage === 'new').length : id === 'calls' ? S.calls.filter(c => daysFromToday(P(c.at)) === 0).length : 0;
    if (!n) return '';
    const lbl = id === 'leads' ? n + ' new' : n + ' today';
    return plain ? `<span class="count" aria-label="${lbl}">${n}</span>` : `<span class="badge" aria-label="${lbl}">${n}</span>`;
  }
  function renderShell(page) {
    const pages = PAGES.filter(p => can(p.id));
    const sub = p => p.id !== 'leads' || page !== 'leads' ? '' : `<div class="nav__sub" role="group" aria-label="Pipeline stages">${NL.STAGES.map(([k, n]) =>
      `<a href="#/leads" data-act="nav-stage" data-stage="${k}" ${page === 'leads' && ui.stage === k ? 'aria-current="true"' : ''}><span>${n}</span><span class="count">${S.leads.filter(l => l.stage === k).length}</span></a>`).join('')}</div>`;
    $('#nav').innerHTML = pages.map(p => (p.id === 'settings' ? '<div class="sep" role="separator"></div>' : '') +
      `<a href="#/${p.id}" title="${label(p)}" ${p.id === page ? 'aria-current="page"' : ''}>${ico(p.icon)}<span class="nav__t">${label(p)}</span>${badge(p.id, true)}</a>` + sub(p)).join('');
    const today = S.calls.filter(c => daysFromToday(P(c.at)) === 0), ans = today.filter(c => c.outcome !== 'missed').length, booked = today.filter(c => c.outcome === 'booked').length;
    $('#notice').innerHTML = `<div class="notice__card"><p class="notice__k"><span class="live__dot" aria-hidden="true"></span>AI receptionist · Live</p>
      <p class="notice__v"><b>${ans}</b> call${ans === 1 ? '' : 's'} answered today</p><p class="notice__s">${booked ? booked + ' booked into your calendar' : 'Answering 24/7, even when you are on a job'}</p>
      <a class="notice__a" href="#/calls">See calls ${ico('arrow')}</a></div>`;
    const tabIds = role() === 'owner' ? ['today', 'leads', 'calls', 'jobs'] : ['today', 'jobs', 'team', 'ask'].filter(can);
    const inMore = !tabIds.includes(page);
    $('#tabs').innerHTML = tabIds.map(id => { const p = PAGES.find(x => x.id === id); return `<a href="#/${id}" ${id === page ? 'aria-current="page"' : ''}>${ico(p.icon)}<span>${id === 'team' ? 'Chat' : label(p)}</span>${badge(id)}</a>`; }).join('') +
      `<button type="button" data-act="more" ${inMore ? 'aria-current="page"' : ''} aria-haspopup="dialog">${ico('more')}<span>More</span></button>`;
    const me = meP();
    $('#me').innerHTML = `<span class="av av--${me.id}">${me.initials}</span><span><b>${esc(me.name)}</b><small>${role() === 'owner' ? 'Owner (admin)' : 'Employee · ' + esc(me.role)}</small></span><button type="button" class="icon-btn" data-act="signout" aria-label="Sign out" title="Sign out">${ico('out-door')}</button>`;
    $('#ask-top').hidden = !can('ask');
    $$('.demo-bar [data-role]').forEach(b => b.setAttribute('aria-pressed', String(!!S.session && role() === b.dataset.role)));
  }
  function moreSheet() {
    const tabIds = role() === 'owner' ? ['today', 'leads', 'calls', 'jobs'] : ['today', 'jobs', 'team', 'ask'];
    const rest = PAGES.filter(p => can(p.id) && !tabIds.includes(p.id));
    const sh = $('#sheet');
    sh.innerHTML = `<h2>More</h2>` + rest.map(p => `<a href="#/${p.id}">${`<span class="ic">${ico(p.icon)}</span>`}${label(p)}</a>`).join('') +
      `<button type="button" class="item" data-act="signout"><span class="ic">${ico('out-door')}</span>Sign out</button>`;
    openLayer(sh);
  }

  function showLogin() {
    $('#app').hidden = true; $('#login').hidden = false; closeLayers(true);
    $$('.demo-bar [data-role]').forEach(b => b.setAttribute('aria-pressed', 'false'));
    $('#login').innerHTML = `
      <div>
      <form class="login__card" id="login-form">
        <div class="login__brand"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#121211"/><path fill="#f1efe9" fill-rule="evenodd" d="M9 7h8.5a6.5 6.5 0 0 1 0 13H13.5v5H9zm4.5 4.2v4.6h4a2.3 2.3 0 0 0 0-4.6z"/><circle cx="23.5" cy="23.5" r="2.6" fill="#ff5a1f"/></svg><span><b>PRXY</b> Command Center</span></div>
        <h1>Sign in to ${esc(NL.BIZ)}</h1>
        <p class="login__sub">Your private back office. Customers never see this.</p>
        <fieldset class="roles" style="border:0;padding:0">
          <legend class="sr">Choose a demo account</legend>
          <label class="role"><input type="radio" name="role" value="owner" checked><span class="av av--erik">${esc(NL.TEAM[0].initials)}</span><span><b>${esc(NL.TEAM[0].name)} · Owner</b><small>Admin. Sees everything: money, leads, calls, the team and Ask AI.</small></span><span class="tick" aria-hidden="true"></span></label>
          <label class="role"><input type="radio" name="role" value="crew"><span class="av av--tony">TR</span><span><b>Tony Ruiz · Employee</b><small>Crew lead. Sees his own jobs, the team chat and the customer contact for his jobs. No money.</small></span><span class="tick" aria-hidden="true"></span></label>
        </fieldset>
        <div class="field"><label for="l-email">Email</label><input id="l-email" type="email" value="${demoEmail('owner')}" autocomplete="off" readonly></div>
        <div class="field"><label for="l-pass">Password</label><input id="l-pass" type="password" value="demo-password" autocomplete="off" readonly></div>
        <button class="btn btn--dark" type="submit">Sign in ${ico('arrow')}</button>
        <p class="login__fine">Demo login with sample accounts. No real accounts or data.</p>
      </form>
      <p class="login__side">Two sides, one system: customers book on the <a href="${NL.SITE}">public website</a>; the business runs everything from here.</p>
      </div>`;
    const f = $('#login-form');
    f.addEventListener('change', () => { f.querySelector('#l-email').value = demoEmail(f.role.value); });
    f.addEventListener('submit', e => { e.preventDefault(); signIn(f.role.value); });
  }
  function signIn(r) {
    S.session = { role: r, user: r === 'owner' ? 'erik' : 'tony' };
    save();
    const pg = route().page;
    if (!can(pg) && pg !== 'booking') location.hash = '#/today';
    render();
    toast(r === 'owner' ? 'Signed in as ' + NL.TEAM[0].name.split(' ')[0] + ' (owner)' : 'Signed in as Tony (employee)');
  }

  /* ---------- router ---------- */
  function route() { const h = location.hash.replace(/^#\/?/, '').split('/'); return { page: h[0] || 'today', id: h[1] ? decodeURIComponent(h[1]) : null }; }
  let lastPage = null;
  const VIEWS = {};
  const AFTER = {};
  function render() {
    if (!S.session) { showLogin(); lastPage = null; return; }
    $('#login').hidden = true; $('#app').hidden = false;
    let { page, id } = route();
    if (page === 'booking') {
      const l = S.leads.find(x => x.bookingId === id) || importInbox(false);
      location.replace(l ? (can('leads') ? '#/leads/' + l.id : '#/jobs/' + l.jobIds[0]) : '#/today'); return;
    }
    if (!PAGES.find(p => p.id === page)) page = 'today';
    renderShell(page);
    const main = $('#main');
    const keepScroll = page === lastPage;
    const y = window.scrollY;
    main.innerHTML = can(page) ? VIEWS[page](id) : lockedView(page);
    if (can(page) && AFTER[page]) AFTER[page](id);
    document.title = (PAGES.find(p => p.id === page).label) + ' · PRXY Command Center (demo)';
    if (!keepScroll && !matchMedia('(prefers-reduced-motion: reduce)').matches) { main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); }
    if (keepScroll) window.scrollTo(0, y); else { window.scrollTo(0, 0); if (lastPage) main.focus({ preventScroll: true }); }
    lastPage = page;
    // drawers
    const isDesk = matchMedia('(min-width:1024px)').matches;
    if (id && can(page) && page === 'leads' && Q.lead(id)) openDrawer(leadDetail(Q.lead(id)), 'lead:' + id);
    else if (id && can(page) && page === 'jobs' && Q.job(id)) openDrawer(jobDetail(Q.job(id)), 'job:' + id);
    else if (id && can(page) && page === 'revenue' && Q.inv(id)) openDrawer(invDetail(Q.inv(id)), 'inv:' + id);
    else if (id && can(page) && page === 'calls' && !isDesk && Q.call(id)) openDrawer(`<div class="det">${callDetail(Q.call(id))}</div>`, 'call:' + id, 'Call');
    else closeDrawer();
    ui.fresh = null;
  }
  function lockedView(page) {
    const p = PAGES.find(x => x.id === page);
    return `<div class="locked panel"><div class="ic ic--warn">${ico('lock')}</div><h1>${esc(p.label)} is owner-only</h1><p>${esc(NL.TEAM[0].name.split(' ')[0])} decides what each person can see in Settings &rarr; Team. Tony's account can't open this page right now.</p><p style="margin-top:16px"><a class="btn btn--sm" href="#/today">Back to Today</a></p></div>`;
  }

  /* ---------- small builders ---------- */
  const SRC_ICON = { ai_call: 'phone', form: 'file', chat: 'chat', google: 'search', referral: 'userplus' };
  function autoTag(l) {
    if (l.bookedVia === 'website') return `<span class="auto">${ico('zap')}Booked on your website</span>`;
    return ({ ai_call: `<span class="auto">${ico('zap')}Added by AI receptionist</span>`, chat: `<span class="auto">${ico('zap')}Added by website chat</span>`, form: `<span class="auto">${ico('zap')}Added from website form</span>`, google: `<span class="auto">${ico('zap')}Logged automatically</span>` })[l.source] || '';
  }
  const bookedTag = j => ({ ai: `<span class="auto">${ico('zap')}Booked by AI receptionist</span>`, website: `<span class="auto">${ico('zap')}Booked on your website</span>`, chat: `<span class="auto">${ico('zap')}Booked by website chat</span>`, form: `<span class="auto">${ico('zap')}From website form</span>`, google: `<span class="auto">${ico('zap')}Logged automatically</span>` })[j.bookedBy] || '';
  const OUT = {
    booked: ['Booked', 'good', 'check'], answered: ['Question answered', 'info', 'text'],
    message: ['Message taken', 'warn', 'file'], missed: ['Missed, texted back', 'bad', 'missed']
  };
  const outPill = o => `<span class="pill pill--${OUT[o][1]}">${ico(OUT[o][2])}${OUT[o][0]}</span>`;
  const stageName = s => (NL.STAGES.find(x => x[0] === s) || [s, s])[1];
  const crewAv = crew => `<span class="av-stack">${crew.map(c => { const p = Q.person(c); return `<span class="av av--sm av--${p.id}" title="${esc(p.name)}">${p.initials}</span>`; }).join('')}</span>`;
  const crewNames = crew => crew.map(c => first(Q.person(c).name)).join(' & ');

  function trail(steps, at) {
    return `<div class="trail" role="list" aria-label="Progress">${steps.map((s, i) => `<div class="trail__s ${i <= at ? 'on' : ''} ${i === at ? 'now' : ''}" role="listitem"><i></i><span>${s}</span></div>`).join('')}</div>`;
  }
  function leadTrail(l) {
    const steps = [l.source === 'ai_call' ? 'Call' : l.bookedVia === 'website' ? 'Booking' : l.source === 'chat' ? 'Chat' : l.source === 'referral' ? 'Referral' : 'Form', 'Lead', 'Visit', 'Quote', l.stage === 'lost' ? 'Lost' : 'Won', 'Paid'];
    let at = 1;
    if ((l.jobIds || []).length) at = 2;
    if (l.quoteAt || l.stage === 'quote') at = 3;
    if (l.stage === 'won' || l.stage === 'lost') at = 4;
    if ((l.invoiceIds || []).some(i => { const v = Q.inv(i); return v && v.paidAt && v.kind !== 'deposit'; })) at = 5;
    return trail(steps, at);
  }

  /* ---------- charts ---------- */
  function niceMax(v) { const step = v > 100000 ? 50000 : v > 20000 ? 25000 : 5000; return Math.max(step, Math.ceil(v / step) * step); }
  function lineChart(months) {
    const n = months.length, max = niceMax(Math.max(...months.map(m => m.total)));
    const X = i => (i + .5) / n * 100, Y = v => 100 - v / max * 100;
    const full = months.filter(m => !m.current), pts = full.map((m, i) => X(i).toFixed(2) + ',' + Y(m.total).toFixed(2));
    const last = full.length - 1, cur = months[n - 1];
    const area = `M${X(0)},100 L${pts.join(' L')} L${X(last)},100 Z`;
    const grid = [0, .5, 1].map(f => `<div class="lc__grid" style="bottom:${f * 100}%"></div>`).join('');
    const ylab = [0, .5, 1].map(f => `<span style="bottom:${f * 100}%">${moneyK(max * f)}</span>`).join('');
    const dots = months.map((m, i) => `<i class="lc__pt ${i === last ? 'last' : ''}" style="left:${X(i)}%;top:${Y(m.total)}%"></i>`).join('');
    const best = full.reduce((a, b) => b.total > a.total ? b : a, full[0]), bi = months.indexOf(best);
    const labels = `<span class="lc__lab" style="left:${X(last)}%;top:${Y(full[last].total)}%">${moneyK(full[last].total)}</span>` + (bi !== last && bi < last - 1 ? `<span class="lc__lab" style="left:${X(bi)}%;top:${Y(best.total)}%">${moneyK(best.total)}</span>` : '');
    const hits = months.map((m, i) => `<button type="button" data-i="${i}" data-x="${X(i)}" data-y="${Y(m.total)}" data-tip="<b>${money(m.total)}</b><br>${esc(m.long)}${m.current ? ' so far' : ''} · ${pl(m.count, 'invoice')} paid" aria-label="${esc(m.long)}${m.current ? ' so far' : ''}: ${money(m.total)}"></button>`).join('');
    return `<div class="lc"><div class="lc__y" aria-hidden="true">${ylab}</div><div class="lc__plot">${grid}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="${area}"/><polyline class="line" points="${pts.join(' ')}"/>${cur.current ? `<line class="partial" x1="${X(last)}" y1="${Y(full[last].total)}" x2="${X(n - 1)}" y2="${Y(cur.total)}"/>` : ''}</svg>
        ${dots}${labels}<i class="lc__cross" aria-hidden="true"></i><div class="lc__hit">${hits}</div><div class="tip" aria-hidden="true"></div></div>
        <div class="lc__x" aria-hidden="true">${months.map(m => `<span>${esc(m.label)}</span>`).join('')}</div></div>
      <div class="legend" style="margin-top:10px"><span><i></i>Paid that month</span>${cur.current ? '<span><i class="cur"></i>This month so far</span>' : ''}</div>
      <details class="table-view"><summary>Show as table</summary><table><thead><tr><th>Month</th><th>Invoices paid</th><th>Revenue</th></tr></thead><tbody>${months.map(m => `<tr><td>${esc(m.long)}${m.current ? ' (so far)' : ''}</td><td>${m.count}</td><td>${money(m.total)}</td></tr>`).join('')}</tbody></table></details>`;
  }
  function spark(vals) {
    const max = Math.max(1, ...vals), min = Math.min(0, ...vals), n = vals.length;
    const pts = vals.map((v, i) => (i / (n - 1) * 100).toFixed(1) + ',' + (24 - (v - min) / (max - min || 1) * 22).toFixed(1)).join(' ');
    return `<svg class="spark" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"/></svg>`;
  }
  function hbars(rows, opt = {}) {
    const max = Math.max(1, ...rows.map(r => r.value)), tot = rows.reduce((s, r) => s + r.value, 0) || 1;
    return `<ul class="hbars">${rows.map(r => `<li class="${opt.hl && opt.hl(r) ? 'hl' : ''}"><span class="lab">${r.icon ? ico(r.icon) : ''}${esc(r.label)}</span><span class="val">${opt.fmt ? opt.fmt(r.value) : r.value}<small>${r.value && r.value / tot < .005 ? '&lt;1' : Math.round(r.value / tot * 100)}%</small></span><span class="track"><span class="fill" style="width:${r.value / max * 100}%"></span></span></li>`).join('')}</ul>
      <details class="table-view"><summary>Show as table</summary><table><tbody>${rows.map(r => `<tr><td>${esc(r.label)}</td><td>${opt.fmt ? opt.fmt(r.value) : r.value}</td></tr>`).join('')}</tbody></table></details>`;
  }

  /* ================= TODAY: insight row (donut, funnel, pace ring) ================= */
  const DONUT_C = ['var(--orange)', '#d8d3ca', '#8f8a82', '#5c5953', '#3d3b37', '#2c2b28'];
  function donut(rows) {
    const tot = rows.reduce((s, r) => s + r.value, 0) || 1, R = 15.915; let off = 25;
    const segs = rows.filter(r => r.value).map((r, i) => { const p = r.value / tot * 100, el = `<circle r="${R}" cx="21" cy="21" fill="none" stroke="${DONUT_C[i] || '#eee'}" stroke-width="6" stroke-dasharray="${Math.max(0, p - .8).toFixed(2)} ${(100 - p + .8).toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}"/>`; off -= p; return el; }).join('');
    const legend = rows.filter(r => r.value).slice(0, 5).map((r, i) => `<li><i style="background:${DONUT_C[i]}"></i><span>${esc(r.label)}</span><b class="num">${Math.round(r.value / tot * 100)}%</b></li>`).join('');
    return `<div class="donut"><svg viewBox="0 0 42 42" aria-hidden="true">${segs}</svg><div class="donut__c"><b class="num">${tot}</b><small>leads</small></div></div><ul class="legend">${legend}</ul>`;
  }
  function sitePanel() {
    // Website + AI receptionist results, last 30 days. Visits are sample numbers made from the lead count (no real traffic in the demo).
    const since = Q.daysAgo(29), calls = S.calls.filter(c => P(c.at) >= since), ans = calls.filter(c => c.outcome !== 'missed');
    const avgS = ans.length ? Math.round(ans.reduce((s, c) => s + (+c.duration || 0), 0) / ans.length) : 0;
    const booked = S.jobs.filter(j => j.bookedAt && P(j.bookedAt) >= since && ['ai', 'website', 'chat'].includes(j.bookedBy)).length;
    const leads30 = S.leads.filter(l => P(l.created) >= since).length;
    let seed = (NL.BIZ.length * 97) % 233 + 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const days = Array.from({ length: 30 }, (_, i) => { const d = NL.addDays(today(), i - 29), wk = d.getDay() === 0 || d.getDay() === 6 ? .7 : 1; return Math.round((leads30 * 1.4 + 18) * wk * (.65 + rnd() * .7)); });
    const visits = days.reduce((s, v) => s + v, 0), max = Math.max(...days);
    const bars = days.map((v, i) => `<i style="height:${(v / max * 100).toFixed(0)}%" title="${v} visits"></i>`).join('');
    const stat = (v, l, d) => `<div class="site__s"><b class="num">${v}</b><span>${l}</span><small>${d}</small></div>`;
    return `<section class="panel panel--dark site" aria-labelledby="site-h"><div class="panel__h"><div><h2 id="site-h">Your website &amp; <em class="serif">AI receptionist</em></h2><p>Last 30 days</p></div><span class="live"><i></i>Live</span></div>
      <div class="panel__b site__b">
        <div class="site__chart"><div class="site__bars" aria-hidden="true">${bars}</div><p class="site__cap">Website visits per day</p></div>
        <div class="site__stats">${stat(visits.toLocaleString(), 'Website visits', 'People who looked you up')}${stat(ans.length, 'Calls answered by AI', calls.length - ans.length ? (calls.length - ans.length) + ' missed, all texted back' : 'None missed')}${stat(Math.floor(avgS / 60) + 'm ' + String(avgS % 60).padStart(2, '0') + 's', 'Avg call length', 'Long enough to book')}${stat(booked, 'Jobs booked for you', 'By the AI and your website')}</div>
      </div></section>`;
  }
  function insights(m12) {
    const src = Q.sources(30).map(r => ({ ...r, label: r.key === 'ai_call' ? 'AI receptionist' : r.key === 'referral' ? 'Referrals' : r.label }));
    const st = k => S.leads.filter(l => l.stage === k).length;
    const fun = [['New', st('new') + st('contacted') + st('quote') + st('won') + st('lost')], ['Talked to', st('contacted') + st('quote') + st('won')], ['Quote sent', st('quote') + st('won')], ['Won', st('won')]];
    const fmax = Math.max(1, fun[0][1]);
    const funnel = `<div class="funnel">${fun.map(([l, v], i) => `<div class="funnel__c"><span class="funnel__bar ${i === 3 ? 'is-won' : ''}" style="height:${Math.max(6, v / fmax * 100)}%"></span><b class="num">${v}</b><small>${l}</small></div>`).join('')}</div>`;
    const cur = m12[11], prev = m12[10], d = today(), dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const pct = prev.total ? Math.min(1, cur.total / prev.total) : 0, dayPct = d.getDate() / dim;
    const ring = `<div class="ring"><svg viewBox="0 0 42 42" aria-hidden="true"><circle r="15.915" cx="21" cy="21" fill="none" stroke="var(--sunk)" stroke-width="5"/><circle r="15.915" cx="21" cy="21" fill="none" stroke="var(--orange)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(pct * 100).toFixed(1)} ${(100 - pct * 100).toFixed(1)}" stroke-dashoffset="25"/></svg><div class="donut__c"><b class="num">${Math.round(pct * 100)}%</b><small>of ${esc(prev.label)}</small></div></div>
      <p class="ring__t">${money(cur.total)} paid so far this month. ${pct >= dayPct ? '<b class="up">Ahead of pace</b>' : 'A bit behind pace'} with ${dim - d.getDate()} days left.</p>`;
    const owner = can('revenue');
    return `<div class="insights">
      <section class="panel lift" aria-labelledby="ins-src"><div class="panel__h"><div><h2 id="ins-src">Where leads came from</h2><p>Last 30 days</p></div></div><div class="panel__b donut-wrap">${donut(src)}</div></section>
      <section class="panel lift" aria-labelledby="ins-fun"><div class="panel__h"><div><h2 id="ins-fun">Lead to job</h2><p>How far leads get</p></div><a class="link" href="#/leads">Pipeline ${ico('arrow')}</a></div><div class="panel__b">${funnel}</div></section>
      ${owner ? `<section class="panel lift panel--dark" aria-labelledby="ins-pace"><div class="panel__h"><div><h2 id="ins-pace">This month</h2><p>Compared with last month</p></div></div><div class="panel__b">${ring}</div></section>` : ''}
    </div>`;
  }

  /* ================= GOALS: monthly targets with pace rings ================= */
  function goalNumbers() {
    const d = today(), y = d.getFullYear(), m = d.getMonth();
    const inMonth = (iso, yy, mm) => { if (!iso) return false; const x = P(iso); return x.getFullYear() === yy && x.getMonth() === mm; };
    const pm = new Date(y, m - 1, 1), py = pm.getFullYear(), pmm = pm.getMonth();
    const booked = (yy, mm) => S.jobs.filter(j => inMonth(j.bookedAt || (j.date + 'T08:00'), yy, mm));
    const ai = (yy, mm) => booked(yy, mm).filter(j => ['ai', 'website', 'chat'].includes(j.bookedBy));
    const leads = (yy, mm) => S.leads.filter(l => inMonth(l.created, yy, mm));
    return {
      revenue: { cur: Q.sum(Q.paidIn(y, m)), prev: Q.sum(Q.paidIn(py, pmm)) },
      jobs: { cur: booked(y, m).length, prev: booked(py, pmm).length },
      ai: { cur: ai(y, m).length, prev: ai(py, pmm).length },
      leads: { cur: leads(y, m).length, prev: leads(py, pmm).length }
    };
  }
  const GOALS = [
    ['revenue', 'Money collected', 'dollar', true],
    ['jobs', 'Jobs booked', 'cal'],
    ['ai', 'Booked by AI & website', 'spark'],
    ['leads', 'New leads', 'users']
  ];
  function goalTargets(n) {
    if (S.goals) return S.goals;
    const up = (v, step, min) => Math.max(min, Math.ceil(v * 1.1 / step) * step);
    const cnt = (k, min) => Math.max(min, Math.ceil(n[k].prev * 1.1), n[k].cur + Math.ceil(n[k].cur * 0.6) + 2);
    return { revenue: up(n.revenue.prev, 500, 5000), jobs: cnt('jobs', 10), ai: cnt('ai', 5), leads: cnt('leads', 10) };
  }
  VIEWS.goals = function () {
    const n = goalNumbers(), t = goalTargets(n), d = today();
    const dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), dayPct = d.getDate() / dim, left = dim - d.getDate();
    const wksLeft = Math.max(1, left / 7);
    const fmt = (k, v) => k === 'revenue' ? money(v) : String(v);
    const cards = GOALS.map(([k, l, ic, isMoney]) => {
      const cur = n[k].cur, tg = Math.max(1, +t[k] || 1), pct = Math.min(1, cur / tg), need = Math.max(0, tg - cur);
      const st = cur >= tg ? ['done', 'Goal hit'] : pct >= dayPct - 0.03 ? ['on', 'On pace'] : ['behind', 'Behind pace'];
      const perWk = need / wksLeft, perTxt = isMoney ? money(perWk) : (perWk < 1 ? 'about 1' : Math.ceil(perWk));
      const C = 2 * Math.PI * 15.915, mark = (dayPct * 100).toFixed(1);
      return `<section class="goal goal--${st[0]}" aria-labelledby="g-${k}">
        <div class="goal__top"><span class="goal__ic">${ico(ic)}</span><h2 id="g-${k}">${l}</h2><span class="goal__st">${st[1]}</span></div>
        <div class="goal__ring"><svg viewBox="0 0 42 42" aria-hidden="true"><circle r="15.915" cx="21" cy="21" fill="none" class="goal__track" stroke-width="4"/><circle r="15.915" cx="21" cy="21" fill="none" class="goal__fill" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(pct * 100).toFixed(1)} ${(100 - pct * 100).toFixed(1)}" stroke-dashoffset="25" pathLength="100"/><circle r="15.915" cx="21" cy="21" fill="none" class="goal__pace" stroke-width="5.5" stroke-dasharray="0.6 99.4" stroke-dashoffset="${(25 - mark).toFixed(1)}" pathLength="100"/></svg>
          <div class="goal__c"><b class="num">${Math.round(pct * 100)}%</b><small>${fmt(k, cur)} of ${fmt(k, tg)}</small></div></div>
        <p class="goal__t">${cur >= tg ? `Done with ${left} days to spare.` : `${fmt(k, need)} to go. That's ${perTxt} a week for the rest of the month.`}</p>
        <p class="goal__prev">Last month: ${fmt(k, n[k].prev)}</p>
      </section>`;
    }).join('');

    // What stands out (plain words, made from the data)
    const notes = [];
    const src = Q.sources(30).filter(r => r.value);
    if (src[0]) notes.push(`Most new leads came from <b>${esc(src[0].key === 'ai_call' ? 'the AI receptionist' : src[0].label)}</b> (${src[0].value} in the last 30 days).`);
    const hrs = {}; S.calls.filter(c => P(c.at) >= Q.daysAgo(29)).forEach(c => { const h = P(c.at).getHours(); hrs[h] = (hrs[h] || 0) + 1; });
    const hb = Object.entries(hrs).sort((a, b) => b[1] - a[1])[0];
    if (hb) { const h = +hb[0], lab = (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'); notes.push(`Your phone rings most around <b>${lab}</b>. That's when the AI saves you the most.`); }
    const after = S.calls.filter(c => { const x = P(c.at), h = x.getHours(); return x >= Q.daysAgo(29) && c.outcome !== 'missed' && (h < 7 || h >= 18 || x.getDay() === 0); }).length;
    if (after) notes.push(`<b>${pl(after, 'call')}</b> came in after hours or on Sunday and still got answered.`);
    const big = Q.paidIn(d.getFullYear(), d.getMonth()).sort((a, b) => b.amount - a.amount)[0];
    if (big) notes.push(`Biggest payment this month: <b>${money(big.amount)}</b> from ${esc(big.customer)}.`);
    const behind = GOALS.filter(([k]) => n[k].cur < (+t[k] || 1) && n[k].cur / (+t[k] || 1) < dayPct - 0.03);
    notes.push(behind.length ? `Behind on ${behind.map(g => g[1].toLowerCase()).join(' and ')}. Calling back this week's quotes is the fastest fix.` : 'Every goal is on pace or done. Nice month.');

    const form = GOALS.map(([k, l, , isMoney]) => `<label><span>${l}</span><input name="${k}" inputmode="numeric" value="${isMoney ? t[k] : t[k]}" aria-label="${l} goal"></label>`).join('');
    const mLabel = d.toLocaleDateString('en-US', { month: 'long' });
    return `<header class="ph"><div><h1>${mLabel} <em class="serif">goals</em></h1><p>${left} days left. The thin mark on each ring shows where you should be by today.</p></div></header>
      <div class="goals">${cards}</div>
      <div class="goals-low">
        <section class="panel" aria-labelledby="so-h"><div class="panel__h"><div><h2 id="so-h">What stands out</h2><p>Written for you from this month's numbers</p></div></div><ul class="stands">${notes.map(x => `<li>${ico('spark')}<p>${x}</p></li>`).join('')}</ul></section>
        <section class="panel" aria-labelledby="set-h"><div class="panel__h"><div><h2 id="set-h">Set your goals</h2><p>${S.goals ? 'Your numbers' : 'Change any number and save'}</p></div></div>
          <form class="goal-form" data-form="goals">${form}<button class="btn btn--dark" type="submit">Save goals</button></form></section>
      </div>`;
  };

  /* ================= PLAN MEMBERS: maintenance plan + invite past customers (Dec 4 2026, from the "$7M HVAC CRM" TikTok) ================= */
  const PLAN = (() => {
    const t = (new URLSearchParams(location.search).get('trade') || '').toLowerCase();
    const n = { hvac: ['Comfort Club', 'Furnace and AC tune-up twice a year, priority service, 10% off repairs'], plumbing: ['Peace of Mind Plan', 'Yearly water heater flush and plumbing check, priority service, 10% off repairs'], electrical: ['Safety Plan', 'Yearly panel and safety check, priority service, 10% off repairs'] }[t]
      || ['Roof Care Plan', 'Spring and fall roof check, gutter clean-out, priority storm service, 10% off repairs'];
    return { name: n[0], what: n[1], price: 19 };
  })();
  function planPeople() {
    const h = s => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) % 100003; return x; };
    const last = {};
    Q.paid().forEach(i => { if (!last[i.customer] || i.paidAt > last[i.customer].paidAt) last[i.customer] = i; });
    const all = Object.values(last).map(i => ({ name: i.customer, lastJob: i.type, lastAt: i.paidAt, k: h(i.customer) }));
    const members = all.filter(c => c.k % 3 === 0).map(c => ({ ...c, next: NL.addDays(today(), c.k % 75 - 10) }));
    const others = all.filter(c => c.k % 3 !== 0).sort((a, b) => a.lastAt < b.lastAt ? 1 : -1);
    return { members, others };
  }
  VIEWS.plans = function () {
    const { members, others } = planPeople(), soon = members.filter(m => m.next < NL.addDays(today(), 30)).sort((a, b) => a.next - b.next);
    const inv = new Set(S.plan.invited), booked = new Set(S.plan.booked), notInv = others.filter(o => !inv.has(o.name));
    const stat = (l, v, d) => `<div class="kpi"><span class="kpi__l">${l}</span><span class="kpi__v">${v}</span><span class="kpi__d">${d}</span></div>`;
    const dl = d => { const n = Math.round((d - today()) / DAY); return n < 0 ? `<b class="late">${-n} days overdue</b>` : n === 0 ? 'Due today' : `Due in ${pl(n, 'day')}`; };
    const rows = soon.map(m => `<li><span class="av av--c">${initials(m.name)}</span><span class="t"><b>${esc(m.name)}</b><small>${dl(m.next)} · last job: ${esc(m.lastJob)}</small></span>${booked.has(m.name) ? `<span class="st on">Text sent</span>` : `<button class="btn btn--sm" data-act="plan-book" data-name="${esc(m.name)}">Text to book</button>`}</li>`).join('') || '<li class="empty">No visits due in the next 30 days.</li>';
    const sample = `Hi [first name], it's ${esc(NL.SHORT)}. Thanks again for having us out. We started the ${PLAN.name} (${PLAN.what}) for $${PLAN.price}/mo. Want me to sign you up? Reply YES or STOP to opt out.`;
    return `<header class="ph"><div><h1>Plan <em class="serif">members</em></h1><p>${PLAN.name}: ${esc(PLAN.what)}. $${PLAN.price}/mo (sample price).</p></div></header>
      <div class="kpis kpis--4">${stat('Members', members.length, 'On the plan now')}${stat('Plan income', money(members.length * PLAN.price) + '/mo', 'Comes in every month')}${stat('Visits due', soon.length, 'Next 30 days')}${stat('Past customers', others.length, 'Not on the plan yet')}</div>
      <div class="goals-low">
        <section class="panel" aria-labelledby="due-h"><div class="panel__h"><div><h2 id="due-h">Tune-ups due</h2><p>The AI texts them to pick a time</p></div></div><ul class="team plan-due">${rows}</ul></section>
        <section class="panel" aria-labelledby="inv-h"><div class="panel__h"><div><h2 id="inv-h">Invite past customers</h2><p>${notInv.length ? pl(notInv.length, 'past customer') + ' not invited yet' : 'Everyone has been invited'}</p></div></div>
          <div class="panel__b"><p class="plan-msg">${sample}</p>
          <p class="plan-meta">Goes out one at a time over a few days. Replies land in Calls and Leads, and the AI answers them.${inv.size ? ` <b>${pl(inv.size, 'invite')} sent so far.</b>` : ''}</p>
          ${notInv.length ? `<button class="btn btn--dark" data-act="plan-invite">Invite ${pl(notInv.length, 'past customer')}</button>` : ''}</div></section>
      </div>`;
  };

  /* ================= TODAY ================= */
  function greet(name) { const h = now().getHours(); return (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + ', <em class="serif">' + esc(first(name)) + '</em>.'; }
  function actionItems() {
    const items = [];
    Q.overdue().slice(0, 2).forEach(i => items.push({ key: 'inv-' + i.id, kind: 'Unpaid', href: '#/revenue/' + i.id, t: `${i.customer} owes ${money(i.amount)}`, s: `${i.id} · ${pl(Q.daysLate(i), 'day')} late · reminder texts already sent` }));
    S.leads.filter(l => l.stage === 'new' && l.hot && !l.timeline.some(e => !e.auto && e.type === 'call')).sort((a, b) => a.created < b.created ? 1 : -1).slice(0, 3)
      .forEach(l => items.push({ key: 'call-' + l.id, kind: 'Hot lead', hot: true, href: '#/leads/' + l.id, t: `Call back ${l.name}`, s: `${l.jobType} · came in ${ago(l.created)} · ${NL.SOURCES[l.source]}`, a: money(l.value) }));
    S.leads.filter(l => l.stage === 'quote' && l.quoteAt && (now() - P(l.quoteAt)) / DAY >= 3).sort((a, b) => b.value - a.value).slice(0, 2)
      .forEach(l => items.push({ key: 'quote-' + l.id, kind: 'Quote waiting', href: '#/leads/' + l.id, t: `Check in with ${l.name}`, s: `Quote sent ${Math.round((now() - P(l.quoteAt)) / DAY)} days ago · follow-up text went out automatically`, a: money(l.value) }));
    S.calls.filter(c => c.outcome === 'message' && c.leadId && P(c.at) >= Q.daysAgo(1)).slice(0, 1)
      .forEach(c => items.push({ key: 'msg-' + c.id, kind: 'Message', href: '#/calls/' + c.id, t: `${c.caller} left a message`, s: c.summary }));
    return items;
  }
  function activity(limit) {
    const ev = [], n = now();
    S.leads.forEach(l => l.timeline.forEach(e => { if (e.type !== 'notify') ev.push({ at: e.at, who: l.name, href: '#/leads/' + l.id, text: e.text, auto: e.auto }); }));
    S.invoices.filter(i => !i.leadId && i.paidAt).forEach(i => ev.push({ at: i.paidAt, who: i.customer, href: '#/revenue/' + i.id, text: `Paid ${money(i.amount)} for ${i.type.toLowerCase()} (${i.method.toLowerCase()}).`, auto: true }));
    return ev.filter(e => P(e.at) <= n).sort((a, b) => a.at < b.at ? 1 : -1).slice(0, limit);
  }
  const initials = n => String(n).split(/\s+/).filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
  VIEWS.today = function () {
    const dateLine = now().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    if (role() === 'crew') return crewToday(dateLine);
    const since = NL.addDays(today(), -1); since.setHours(17, 0, 0, 0);
    const nl = S.leads.filter(l => P(l.created) >= since);
    const cl = S.calls.filter(c => P(c.at) >= since);
    const missed = cl.filter(c => c.outcome === 'missed').length;
    const booked = S.jobs.filter(j => j.bookedAt && P(j.bookedAt) >= since && j.bookedBy !== 'owner');
    const aiBooked = booked.filter(j => j.bookedBy === 'ai').length;
    const od = Q.overdue();
    const tj = Q.jobsOn(dkey(today()));
    const brief = `Since 5 PM yesterday: <a href="#/leads">${pl(nl.length, 'new lead')}</a>, ${pl(cl.length - missed, 'call')} answered by the AI${missed ? ` and ${pl(missed, 'missed call')} texted back` : ''}. <b>${pl(booked.length, 'job')} booked for you</b>${aiBooked ? ` (${aiBooked} by the AI)` : ''}. ` +
      (od.length ? `<a href="#/revenue">${pl(od.length, 'invoice')} past due</a> (${money(Q.sum(od))}). ` : 'No late invoices. ') +
      `Today you have <b>${pl(tj.length, 'job')}</b> on the calendar.`;

    // stat cards with a quiet trend line
    const daily = (arr, field, from, to) => { const out = []; for (let d = from; d <= to; d++) { const k = dkey(NL.addDays(today(), d)); out.push(arr.filter(x => (x[field] || '').slice(0, 10) === k).length); } return out; };
    const lw = Q.leadsWeek().length, pw = Q.leadsPrevWeek().length;
    const up = S.jobs.filter(j => j.status === 'scheduled' && P(j.date + 'T00:00') >= today() && P(j.date + 'T00:00') < NL.addDays(today(), 7));
    const m12 = Q.months(12), cur = m12[11], prev = m12[10];
    const cw = Q.callsWeek(), ans = cw.filter(c => c.outcome !== 'missed'), mis = cw.filter(c => c.outcome === 'missed');
    const after = ans.filter(c => { const d = P(c.at), h = d.getHours(); return h < 7 || h >= 18 || d.getDay() === 0; }).length;
    const avg = Q.avgJob();
    const avgByMonth = m12.slice(5, 11).map(m => { const l = Q.paidIn(m.y, m.m).filter(i => i.kind !== 'deposit'); return l.length ? Q.sum(l) / l.length : 0; });
    const kpis = [
      ['#/leads', 'New leads', lw, lw > pw ? `Last 7 days · <b>+${lw - pw}</b>` : `Last 7 days · ${pw} before`, daily(S.leads, 'created', -6, 0)],
      ['#/jobs', 'Booked jobs', up.length, `Next 7 days · ${up.filter(j => ['ai', 'website', 'chat'].includes(j.bookedBy)).length} by AI`, daily(S.jobs.map(j => ({ d: j.date })), 'd', 0, 6)],
      ['#/revenue', 'Revenue this month', money(cur.total), `${prev.label}: ${money(prev.total)}`, m12.slice(0, 11).map(m => m.total)],
      ['#/calls', 'AI calls answered', ans.length, `This week · ${after} after hours`, daily(ans, 'at', -6, 0)],
      ['#/calls', 'Missed calls', mis.length, mis.length ? `All ${mis.length} caught, texted back` : 'None this week', daily(mis, 'at', -6, 0)],
      ['#/revenue', 'Avg job value', money(avg.avg), 'Last 6 months', avgByMonth]
    ].map(([h, l, v, d, tr]) => `<a class="kpi" href="${h}"><span class="kpi__l">${l}</span><span class="kpi__v">${v}</span><span class="kpi__d">${d}</span>${spark(tr)}</a>`).join('');

    const items = actionItems(), doneN = items.filter(x => S.done[x.key]).length;
    const todo = items.map(x => `<li class="${S.done[x.key] ? 'done' : ''}"><input type="checkbox" data-todo="${x.key}" ${S.done[x.key] ? 'checked' : ''} aria-label="Done: ${esc(x.t)}"><span class="t"><span class="kind ${x.hot ? 'hot' : ''}">${x.kind}</span><br><a href="${x.href}">${esc(x.t)}</a><small>${esc(x.s)}</small></span>${x.a ? `<span class="amt">${x.a}</span>` : ''}</li>`).join('');

    const sched = tj.map(j => `<li><time>${hm(j.start)}</time><a href="#/jobs/${j.id}"><b>${esc(j.title)}</b><small>${esc(j.customer)} · ${crewNames(j.crew)}</small>${bookedTag(j) ? `<span class="tags">${bookedTag(j)}</span>` : ''}</a></li>`).join('') || '<li class="empty">Nothing booked today.</li>';
    const act = activity(7).map(e => `<li><a href="${e.href}"><span class="av av--c">${initials(e.who)}</span><span class="t"><p><b>${esc(e.who)}</b> · ${esc(e.text)}</p><small>${ago(e.at)}${e.auto ? `<span class="auto">${ico('zap')}Automatic</span>` : ''}</small></span></a></li>`).join('');
    const team = NL.TEAM.filter(t => t.id !== 'ai').map(t => { const js = Q.jobsOn(dkey(today()), t.id).filter(j => j.status === 'scheduled'); return `<li><span class="av av--${t.id}">${t.initials}</span><span class="t"><b>${esc(t.name)}</b><small>${js.length ? js.map(j => `${esc(j.title)} ${hm(j.start)}`).join(', ') : t.id === 'maria' ? 'In the office' : 'No jobs today'}</small></span><span class="st ${js.length ? 'on' : ''}">${js.length ? pl(js.length, 'job') : t.role === 'Owner' ? 'Owner' : 'Free'}</span></li>`; }).join('');
    const ql = [[NL.SITE, 'globe', 'Customer website', 1], ['#/revenue', 'dollar', 'Unpaid invoices'], ['#/calls', 'phone', 'All calls'], ['#/jobs', 'cal', 'This week'], ['#/ask', 'spark', 'Ask AI'], ['#/settings', 'gear', 'Team access']]
      .map(([h, i, t, ext]) => `<a href="${h}" ${ext ? 'target="_blank" rel="noopener"' : ''}>${ico(i)}${t}</a>`).join('');

    return `
      <section class="brief" aria-labelledby="brief-h">
        <h1 id="brief-h">${greet(NL.TEAM[0].name.split(' ')[0])}</h1>
        <p class="date">${dateLine} · ${esc(NL.BIZ)}</p>
        <p class="brief__text">${brief}</p>
        <p class="brief__foot"><span class="auto">${ico('zap')}Nothing to type in</span>Calls, leads, bookings, texts and payments are logged for you.</p>
      </section>
      <h2 class="sr">Key numbers</h2>
      <div class="kpis">${kpis}</div>
      ${insights(m12)}
      ${can('revenue') ? sitePanel() : ''}
      <div class="today-grid">
        <div class="stack">
          <section class="panel" aria-labelledby="rev-h"><div class="panel__h"><div><h2 id="rev-h">Revenue, last 12 months</h2><p>Paid invoices by month</p></div><a class="link" href="#/revenue">Details ${ico('arrow')}</a></div><div class="panel__b">${lineChart(m12)}</div></section>
          <section class="panel" aria-labelledby="act-h"><div class="panel__h"><div><h2 id="act-h">Recent activity</h2><p>Logged automatically as it happens</p></div><a class="link" href="#/calls">Calls ${ico('arrow')}</a></div><ul class="act">${act}</ul></section>
        </div>
        <div class="stack first-sm">
          <section class="panel" aria-labelledby="att-h"><div class="panel__h"><div><h2 id="att-h">Action items</h2><p>${doneN} of ${items.length} done</p></div></div><ul class="todo">${todo}</ul></section>
          <section class="panel" aria-labelledby="sch-h"><div class="panel__h"><h2 id="sch-h">Today's calendar</h2><a class="link" href="#/jobs">Week ${ico('arrow')}</a></div><ul class="sched">${sched}</ul></section>
          <section class="panel" aria-labelledby="team-h"><div class="panel__h"><h2 id="team-h">Team today</h2><a class="link" href="#/team">Chat ${ico('arrow')}</a></div><ul class="team">${team}</ul></section>
          <section class="panel" aria-labelledby="ql-h"><div class="panel__h"><h2 id="ql-h">Quick links</h2></div><div class="panel__b qlinks">${ql}</div></section>
        </div>
      </div>`;
  };
  function crewToday(dateLine) {
    const me = meP(), td = Q.jobsOn(dkey(today()), me.id), tm = Q.jobsOn(dkey(NL.addDays(today(), 1)), me.id);
    const firstJob = td.find(j => j.status === 'scheduled') || tm[0];
    const brief = `You have <b>${pl(td.length, 'job')} today</b> and <b>${tm.length} tomorrow</b>.` + (firstJob ? ` Next up: ${esc(firstJob.title.toLowerCase())} for ${esc(firstJob.customer)} at ${hm(firstJob.start)}${td.includes(firstJob) ? '' : ' tomorrow'}, ${esc(firstJob.address.split(',')[1] || '').trim()}.` : '');
    const list = (arr, label) => `<section class="panel"><div class="panel__h"><h2>${label}</h2></div>${arr.length ? `<div class="panel__b joblist">${arr.map(jobCard).join('')}</div>` : '<p class="empty">No jobs.</p>'}</section>`;
    const msgs = S.messages.filter(m => m.channel === 'crew').slice(-3).map(m => msgHtml(m)).join('');
    return `<section class="brief"><h1>${greet(me.name)}</h1><p class="date">${dateLine} · ${esc(NL.BIZ)}</p><p class="brief__text">${brief}</p><p class="brief__foot"><span class="auto">${ico('lock')}Employee view</span>You see your jobs, the team chat and the customer contact for your jobs.</p></section>
      <div class="today-grid">${list(td, 'Your jobs today')}${list(tm, 'Tomorrow')}</div>
      <section class="panel"><div class="panel__h"><h2>Latest in #crew</h2><a class="link" href="#/team">Open chat ${ico('arrow')}</a></div><div class="msgs" style="padding-top:4px">${msgs}</div></section>`;
  }
  AFTER.today = () => wireLine();
  AFTER.revenue = () => wireLine();
  function wireLine() {
    $$('.lc__plot').forEach(plot => {
      const tip = $('.tip', plot), cross = $('.lc__cross', plot);
      const show = b => { tip.innerHTML = b.dataset.tip; const w = plot.clientWidth, x = Math.max(70, Math.min(w - 70, +b.dataset.x / 100 * w)); tip.style.left = x + 'px'; tip.style.top = (+b.dataset.y / 100 * plot.clientHeight) + 'px'; cross.style.left = b.dataset.x + '%'; tip.classList.add('on'); cross.classList.add('on'); };
      const hide = () => { tip.classList.remove('on'); cross.classList.remove('on'); };
      $$('.lc__hit button', plot).forEach(b => { b.addEventListener('mouseenter', () => show(b)); b.addEventListener('focus', () => show(b)); b.addEventListener('mouseleave', hide); b.addEventListener('blur', hide); });
    });
  }

  /* ================= LEADS ================= */
  function leadCard(l) {
    const open = ui.move === l.id;
    return `<article class="card ${ui.fresh === l.id ? 'moved' : ''}" draggable="true" data-lead="${l.id}" aria-label="${esc(l.name)}, ${stageName(l.stage)}">
      <div class="card__open" role="button" tabindex="0" data-href="#/leads/${l.id}">
        <div class="card__top"><b>${esc(l.name)}</b>${can('revenue') ? `<span class="val">${money(l.value)}</span>` : ''}</div>
        <div class="job">${esc(l.jobType)}${l.town ? ' · ' + esc(l.town) : ''}</div>
        <div class="tags">${l.hot && ['new', 'contacted', 'quote'].includes(l.stage) ? `<span class="pill pill--hot">${ico('flame')}Hot</span>` : ''}${autoTag(l)}</div>
        <div class="card__foot"><span class="src">${ico(l.bookedVia ? 'globe' : SRC_ICON[l.source])}${esc(l.bookedVia ? 'Website booking' : l.source === 'ai_call' ? 'AI call' : NL.SOURCES[l.source])}</span><span class="age">${ago(l.created)}</span></div>
      </div>
      <div class="card__foot" style="margin-top:8px"><span></span><button type="button" class="move-btn" data-act="move-open" data-id="${l.id}" aria-expanded="${open}">Move ${ico('arrow')}</button></div>
      ${open ? `<div class="move-menu" role="group" aria-label="Move ${esc(l.name)} to">${NL.STAGES.map(([k, n]) => `<button type="button" data-act="move" data-id="${l.id}" data-stage="${k}" ${k === l.stage ? 'disabled' : ''}>${n}</button>`).join('')}</div>` : ''}
    </article>`;
  }
  VIEWS.leads = function () {
    const open = S.leads.filter(l => ['new', 'contacted', 'quote'].includes(l.stage));
    const cols = NL.STAGES.map(([k, n]) => {
      const ls = S.leads.filter(l => l.stage === k).sort((a, b) => a.created < b.created ? 1 : -1);
      return `<section class="col ${ui.stage === k ? 'is-active' : ''}" aria-label="${n}"><div class="col__h"><h2>${n} <span class="n">${ls.length}</span></h2>${can('revenue') ? `<small>${moneyK(ls.reduce((s, l) => s + l.value, 0))}</small>` : ''}</div>
        <div class="col__list" data-stage="${k}">${ls.map(leadCard).join('') || '<p class="empty">Nothing here</p>'}</div></section>`;
    }).join('');
    const won30 = S.leads.filter(l => l.stage === 'won' && P(l.created) >= Q.daysAgo(29)), lost30 = S.leads.filter(l => l.stage === 'lost' && P(l.created) >= Q.daysAgo(29));
    const qv = S.leads.filter(l => l.stage === 'quote');
    const strip = can('revenue') ? `<div class="kpis kpis--4 pipe-kpis">
      <div class="kpi kpi--hero"><span class="kpi__l">Open pipeline</span><span class="kpi__v">${moneyK(open.reduce((s, l) => s + l.value, 0))}</span><span class="kpi__d">${pl(open.length, 'lead')} in play</span></div>
      <div class="kpi"><span class="kpi__l">Quotes out</span><span class="kpi__v">${moneyK(qv.reduce((s, l) => s + l.value, 0))}</span><span class="kpi__d">${pl(qv.length, 'quote')} waiting</span></div>
      <div class="kpi"><span class="kpi__l">Won, 30 days</span><span class="kpi__v">${moneyK(won30.reduce((s, l) => s + l.value, 0))}</span><span class="kpi__d">${pl(won30.length, 'job')}</span></div>
      <div class="kpi"><span class="kpi__l">Close rate</span><span class="kpi__v">${won30.length + lost30.length ? Math.round(won30.length / (won30.length + lost30.length) * 100) : 0}%</span><span class="kpi__d">Won vs lost, 30 days</span></div></div>` : '';
    return `<div class="ph"><div><h1>Leads &amp; <em class="serif">pipeline</em></h1><p>${pl(open.length, 'open lead')}${can('revenue') ? ' worth ' + money(open.reduce((s, l) => s + l.value, 0)) : ''}. New ones land here on their own.</p></div><p class="muted hide-sm" style="font-size:13px">Drag a card to move it.</p></div>
      ${strip}
      <div class="chips board-tabs" role="group" aria-label="Pipeline stage">${NL.STAGES.map(([k, n]) => `<button type="button" class="chip" data-act="stage-tab" data-stage="${k}" aria-pressed="${ui.stage === k}">${n} <span class="n">${S.leads.filter(l => l.stage === k).length}</span></button>`).join('')}</div>
      <div class="board">${cols}</div>`;
  };
  function moveLead(id, stage, how) {
    const l = Q.lead(id); if (!l || l.stage === stage) return;
    l.stage = stage;
    l.timeline.push({ at: NL.stamp(now()), type: stage === 'won' ? 'won' : stage === 'lost' ? 'lost' : 'stage', text: `Moved to ${stageName(stage)}${how ? ' ' + how : ''}.`, auto: false });
    if (stage === 'quote' && !l.quoteAt) l.quoteAt = NL.stamp(now());
    ui.move = null; ui.fresh = id; save(); render();
    toast(`${l.name} moved to ${stageName(stage)}`);
  }
  const TL_ICON = { call: ['phone', 'info'], text: ['text', ''], form: ['file', ''], chat: ['chat', ''], google: ['search', ''], referral: ['userplus', ''], notify: ['zap', 'orange'], booking: ['cal', 'good'], quote: ['file', 'warn'], view: ['check', ''], won: ['check', 'good'], lost: ['x', 'bad'], payment: ['dollar', 'good'], invoice: ['dollar', 'warn'], stage: ['arrow', ''], note: ['clip', ''], globe: ['globe', 'orange'], job: ['check', 'good'] };
  function timelineHtml(tl) {
    return `<ul class="tl">${tl.slice().reverse().map((e, i) => { const [ic, c] = TL_ICON[e.type] || ['clip', '']; return `<li class="${i === 0 && e.fresh ? 'new' : ''}"><span class="ic ${c ? 'ic--' + c : ''}">${ico(ic)}</span><div class="t"><p>${esc(e.text)}</p><small>${when(e.at)}${e.auto ? `<span class="auto">${ico('zap')}Logged automatically</span>` : ''}</small></div></li>`; }).join('')}</ul>`;
  }
  function leadDetail(l) {
    const owner = can('revenue');
    const jobs = (l.jobIds || []).map(Q.job).filter(Boolean);
    const invs = (l.invoiceIds || []).map(Q.inv).filter(Boolean);
    const comp = ui.compose && ui.compose.id === l.id ? ui.compose : null;
    return `<div class="det">
      <div class="det__h"><div style="flex:1;min-width:0"><h2 id="drawer-h">${esc(l.name)}</h2><p class="sub">${esc(l.jobType)} · ${stageName(l.stage)}${owner ? ' · ' + money(l.value) + ' estimate' : ''}</p></div></div>
      <div class="det__tags">${l.hot && ['new', 'contacted', 'quote'].includes(l.stage) ? `<span class="pill pill--hot">${ico('flame')}Hot</span>` : ''}${autoTag(l)}</div>
      <div class="box" style="background:var(--panel)">${leadTrail(l)}</div>
      <dl class="facts">
        <div><dt>Phone</dt><dd>${esc(l.phone)}</dd></div>
        <div><dt>Source</dt><dd>${esc(l.bookedVia ? 'Website booking' : NL.SOURCES[l.source])}</dd></div>
        <div class="full"><dt>Address</dt><dd>${esc(l.address)}</dd></div>
        <div><dt>Job type</dt><dd>${esc(l.jobType)}</dd></div>
        <div><dt>${owner ? 'Estimated value' : 'Came in'}</dt><dd>${owner ? money(l.value) : when(l.created)}</dd></div>
      </dl>
      <h3 class="sr">Stage</h3>
      <div class="stage-seg" role="group" aria-label="Stage">${NL.STAGES.map(([k, n]) => `<button type="button" data-act="move" data-id="${l.id}" data-stage="${k}" aria-pressed="${l.stage === k}">${n}</button>`).join('')}</div>
      ${jobs.length ? `<div class="box"><h3>${ico('cal')}Appointments</h3><div class="next">${jobs.map(j => `<a href="#/jobs/${j.id}"><span class="ic ic--good">${ico('cal')}</span><span class="t"><b>${esc(j.title)}</b><small>${dayLabel(P(j.date + 'T' + j.start), true)}, ${hm(j.start)} · ${crewNames(j.crew)}</small></span>${ico('right', 'chev')}</a>`).join('')}</div></div>` : ''}
      ${owner && invs.length ? `<div class="box"><h3>${ico('dollar')}Invoices</h3><div class="next">${invs.map(i => `<a href="#/revenue/${i.id}"><span class="ic ${i.paidAt ? 'ic--good' : 'ic--warn'}">${ico('dollar')}</span><span class="t"><b>${money(i.amount)} · ${i.paidAt ? 'Paid' : 'Not paid yet'}</b><small>${i.id}${i.kind === 'deposit' ? ' · deposit' : ''}</small></span>${ico('right', 'chev')}</a>`).join('')}</div></div>` : ''}
      <div class="box"><h3>${ico('clip')}Notes <span class="saved" id="saved">Saved</span></h3><textarea class="note-area" data-note="${l.id}" aria-label="Notes about ${esc(l.name)}">${esc(l.note)}</textarea></div>
      <h3 style="font-size:12.5px;font-weight:650;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-3);margin:16px 0 10px">Timeline</h3>
      ${timelineHtml(l.timeline)}
      <div class="manual"><h3>Do it yourself (optional). Most of this happens on its own.</h3>
        <div class="manual__btns">
          <button type="button" class="btn btn--sm" data-act="lead-call" data-id="${l.id}">${ico('phone')}Call</button>
          <button type="button" class="btn btn--sm" data-act="lead-text" data-id="${l.id}">${ico('text')}Text</button>
          ${owner ? `<button type="button" class="btn btn--sm" data-act="lead-quote" data-id="${l.id}">${ico('file')}Send quote</button>` : ''}
        </div>
        ${comp && comp.kind === 'text' ? `<form class="compose" data-form="text" data-id="${l.id}"><label class="sr" for="c-text">Text message</label><textarea id="c-text" rows="3">Hi ${esc(first(l.name))}, this is ${esc(NL.TEAM[0].name.split(' ')[0])} with ${esc(NL.BIZ)}. </textarea><div class="compose__row"><button type="button" class="btn btn--sm btn--ghost" data-act="compose-cancel">Cancel</button><button class="btn btn--sm btn--dark" type="submit">${ico('send')}Send text</button></div></form>` : ''}
        ${comp && comp.kind === 'quote' ? `<form class="compose" data-form="quote" data-id="${l.id}"><label for="c-amt" style="font-size:13px;font-weight:600">Quote amount ($)</label><input id="c-amt" inputmode="numeric" value="${l.value}"><div class="compose__row"><button type="button" class="btn btn--sm btn--ghost" data-act="compose-cancel">Cancel</button><button class="btn btn--sm btn--dark" type="submit">${ico('send')}Send quote</button></div></form>` : ''}
        <p class="muted" style="font-size:12px;margin-top:10px">Demo: these buttons only add a line to the timeline. Nothing is sent.</p>
      </div>
    </div>`;
  }
  function logLead(l, e) { e.fresh = true; e.at = NL.stamp(now()); l.timeline.push(e); }

  /* ================= CALLS ================= */
  function callRow(c, selectable) {
    const l = c.leadId && Q.lead(c.leadId);
    const cur = selectable && route().id === c.id;
    return `<li><a class="row" href="#/calls/${c.id}" ${cur ? 'aria-current="true"' : ''}>
      <span class="ic ic--${OUT[c.outcome][1]}">${ico(OUT[c.outcome][2])}</span>
      <span class="t"><b>${esc(c.caller)}</b><span class="meta">${outPill(c.outcome)}<span>${c.duration ? dur(c.duration) : 'no answer'}</span></span><span class="sum">${esc(c.summary)}</span>
      ${l || c.jobId ? `<span class="tags">${l ? `<span class="auto">${ico('zap')}${c.outcome === 'booked' || (l && P(l.created) - P(c.at) < 6e4 * 5 && P(l.created) >= P(c.at)) ? 'Lead added' : 'Filed under'}: ${esc(first(l.name))}</span>` : ''}${c.jobId && Q.job(c.jobId) ? `<span class="pill pill--good">${ico('cal')}${dayLabel(P(Q.job(c.jobId).date + 'T00:00'))} ${hm(Q.job(c.jobId).start)}</span>` : ''}</span>` : ''}</span>
      <span class="right">${clock(P(c.at))}</span></a></li>`;
  }
  function callDetail(c) {
    const l = c.leadId && Q.lead(c.leadId), j = c.jobId && Q.job(c.jobId);
    const bars = Array.from({ length: 48 }, (_, i) => `<i style="height:${20 + Math.round(Math.abs(Math.sin(i * 1.7 + c.duration)) * 70)}%"></i>`).join('');
    return `<div class="det__h"><span class="ic ic--${OUT[c.outcome][1]}" style="width:42px;height:42px">${ico(OUT[c.outcome][2])}</span><div style="flex:1;min-width:0"><h2 id="drawer-h">${esc(c.caller)}</h2><p class="sub">${esc(c.phone)} · ${when(c.at)} · ${c.duration ? dur(c.duration) + ' long' : 'missed'}</p></div></div>
      <div class="det__tags">${outPill(c.outcome)}<span class="auto">${ico('zap')}${c.outcome === 'missed' ? 'Texted back automatically' : 'Answered by AI receptionist'}</span></div>
      <div class="box box--ai"><h3>${ico('spark')}AI summary</h3><p>${esc(c.summary)}</p></div>
      ${l || j ? `<div class="box"><h3>${ico('arrow')}What happened next (automatic)</h3>${trail(['Call', 'Answered', 'Lead', 'Booked'], j ? 3 : l ? 2 : 1)}<div class="next" style="margin-top:12px">
        ${l ? `<a href="#/leads/${l.id}"><span class="ic ic--orange">${ico('users')}</span><span class="t"><b>Lead: ${esc(l.name)}</b><small>${esc(l.jobType)} · ${stageName(l.stage)}</small></span>${ico('right', 'chev')}</a>` : ''}
        ${j ? `<a href="#/jobs/${j.id}"><span class="ic ic--good">${ico('cal')}</span><span class="t"><b>Appointment: ${esc(j.title)}</b><small>${dayLabel(P(j.date + 'T' + j.start), true)}, ${hm(j.start)}</small></span>${ico('right', 'chev')}</a>` : ''}
      </div></div>` : ''}
      ${c.textBack ? `<div class="box"><h3>${ico('text')}Text-back conversation</h3><div class="tx">${c.textBack.map(t => `<p class="${t.dir === 'out' ? 'ai' : 'caller'}"><small>${t.dir === 'out' ? esc(NL.SHORT) + ' (automatic)' : esc(first(c.caller))} · ${clock(P(t.at))}</small>${esc(t.text)}</p>`).join('')}</div></div>` : ''}
      ${c.duration ? `<div class="box"><h3>${ico('mic')}Recording</h3><div class="player"><button type="button" disabled aria-label="Play recording (not available in the demo)">${ico('play')}</button><div class="wave" aria-hidden="true">${bars}</div></div><small>Recordings appear here. This demo has no audio.</small></div>` : ''}
      ${c.transcript.length ? `<div class="box"><h3>${ico('file')}Transcript</h3><div class="tx">${c.transcript.map(t => `<p class="${t.who}"><small>${t.who === 'ai' ? 'AI receptionist' : esc(first(c.caller))}</small>${esc(t.text)}</p>`).join('')}</div></div>` : ''}`;
  }
  VIEWS.calls = function (id) {
    const f = ui.callFilter;
    const list = S.calls.filter(c => f === 'all' || c.outcome === f).sort((a, b) => a.at < b.at ? 1 : -1);
    const counts = k => S.calls.filter(c => k === 'all' || c.outcome === k).length;
    let day = '', rows = '';
    list.forEach(c => { const d = dayLabel(P(c.at), true); if (d !== day) { day = d; rows += `<li class="day-h">${d}</li>`; } rows += callRow(c, true); });
    const sel = (id && Q.call(id)) || list[0];
    const cw = Q.callsWeek();
    return `<div class="ph"><div><h1>Calls</h1><p>${cw.filter(c => c.outcome !== 'missed').length} answered by the AI this week, ${cw.filter(c => c.outcome === 'booked').length} booked. Every call becomes a lead or a note on its own.</p></div>
        <button type="button" class="btn btn--sm" data-act="sim-call">${ico('phone')}Demo: simulate a call</button></div>
      <section class="panel" style="margin-bottom:14px" aria-label="How calls flow in"><div class="flow">
        <div class="flow__s"><span class="ic ic--info">${ico('phone')}</span><span>Customer calls</span></div><i class="flow__a"></i>
        <div class="flow__s"><span class="ic ic--orange">${ico('spark')}</span><span>AI answers 24/7</span></div><i class="flow__a"></i>
        <div class="flow__s"><span class="ic ic--good">${ico('users')}</span><span>Lead + booking added</span></div><i class="flow__a"></i>
        <div class="flow__s"><span class="ic">${ico('text')}</span><span>You get a text</span></div>
      </div></section>
      <div class="chips" role="group" aria-label="Filter calls" style="margin-bottom:10px">${[['all', 'All'], ['booked', 'Booked'], ['answered', 'Question answered'], ['message', 'Message taken'], ['missed', 'Missed, texted back']].map(([k, n]) => `<button type="button" class="chip" data-act="call-filter" data-k="${k}" aria-pressed="${f === k}">${n} <span class="n">${counts(k)}</span></button>`).join('')}</div>
      <div class="calls-layout">
        <section class="panel" aria-label="Call list" style="overflow:hidden"><ul class="feed">${rows || '<li class="empty">No calls here.</li>'}</ul></section>
        <section class="panel calls-pane" aria-label="Call details"><div class="det">${sel ? callDetail(sel) : ''}</div></section>
      </div>`;
  };
  const SIMS0 = [
    { caller: 'Laura Benson', ph: '0192', addr: '2615 Thornbush Ct, Andover, MN', town: 'Andover', type: 'Leak repair', value: 900, outcome: 'booked', hot: true, off: 1, start: '15:00', title: 'Leak inspection',
      summary: 'Water stain spreading on the bedroom ceiling. Booked a leak inspection for tomorrow 3:00 PM. Prefers texts.',
      tr: [['ai', 'Thanks for calling Northline Roofing. This is the virtual assistant. How can I help?'], ['caller', 'Hi, there\'s a water stain spreading on my bedroom ceiling.'], ['ai', 'Sorry about that. I can book an inspection. What day and time works best for you?'], ['caller', 'Tomorrow afternoon if you can.'], ['ai', 'Tomorrow at 3:00 PM is open. Does that work?'], ['caller', 'Yes, that works. I\'m Laura Benson, 2615 Thornbush Court in Andover.'], ['ai', 'You\'re booked, Laura. You\'ll get a text confirmation in a moment.']] },
    { caller: 'Ed Novotny', ph: '0115', addr: '930 Quarry Hill Rd, Ramsey, MN', town: 'Ramsey', type: 'Storm & hail repair', value: 3800, outcome: 'message', hot: false,
      summary: 'Wind tore a few shingles off the back side. Wants a price. Asked for a call after 5 PM.',
      tr: [['ai', 'Thanks for calling Northline Roofing. This is the virtual assistant. How can I help?'], ['caller', 'The wind took some shingles off the back of my house. What would that cost?'], ['ai', 'It depends on the damage, so Erik will call you with a price. When is a good time?'], ['caller', 'After 5. Ed Novotny, 930 Quarry Hill Road, Ramsey.'], ['ai', 'Got it, Ed. Erik will call after 5 PM.']] },
    { caller: 'Sophie Tran', ph: '0127', addr: '48 Lantern Ct, Champlin, MN', town: 'Champlin', type: 'Gutters', value: 2800, outcome: 'booked', hot: false, off: 2, start: '11:00', title: 'Gutter estimate',
      summary: 'Wants new seamless gutters with guards before spring. Booked an estimate.',
      tr: [['ai', 'Thanks for calling Northline Roofing. This is the virtual assistant. How can I help?'], ['caller', 'I\'d like a quote for new gutters with guards.'], ['ai', 'Happy to help. I can book a free estimate. What day and time is good for you?'], ['caller', 'Later this week, late morning.'], ['ai', 'I have 11:00 AM in two days. Does that work?'], ['caller', 'Sure. Sophie Tran, 48 Lantern Court in Champlin.'], ['ai', 'You\'re all set, Sophie. A confirmation text is on its way.']] }
  ];
  const SIMS = PKS ? PKS.sims.map((x, i) => Object.assign({}, SIMS0[i], { type: x.type, value: x.value, outcome: x.outcome, title: x.title || SIMS0[i].title, summary: x.summary,
    tr: [['ai', 'Thanks for calling ' + NL.BIZ + '. This is the virtual assistant. How can I help?'], ...x.transcript.map(([w, t]) => [w, String(t).replace(/\{BIZ\}/g, NL.BIZ)])] }))
    : SIMS0.map(x => Object.assign({}, x, { tr: x.tr.map(([w, t]) => [w, t.replace('Northline Roofing', NL.BIZ)]) }));
  function simulateCall() {
    const k = (S.seq.call - 100) % SIMS.length, s = SIMS[k];
    const at = NL.stamp(now()), cid = 'C' + (++S.seq.call), lid = 'L' + (++S.seq.lead);
    let jid = null;
    const lead = { id: lid, name: s.caller, phone: '(763) 555-' + s.ph, address: s.addr, town: s.town, source: 'ai_call', jobType: s.type, value: s.value, stage: 'new', created: at, hot: s.hot, note: s.summary, quoteAt: null, jobIds: [],
      timeline: [{ at, type: 'call', text: 'Called the business line. The AI receptionist answered, took the details and added this lead.', auto: true }, { at, type: 'notify', text: 'You were texted a summary of this lead.', auto: true }] };
    if (s.outcome === 'booked') {
      jid = 'J' + (++S.seq.job);
      let o = s.off; if (NL.addDays(today(), o).getDay() === 0) o++;
      const date = dkey(NL.addDays(today(), o));
      S.jobs.push({ id: jid, leadId: lid, customer: s.caller, phone: lead.phone, address: s.addr, date, start: s.start, end: NL.pad(+s.start.slice(0, 2) + 1) + ':00', title: s.title, type: s.type, crew: ['erik'], bookedBy: 'ai', bookedAt: at, status: 'scheduled', note: s.summary });
      lead.jobIds.push(jid);
      lead.timeline.push({ at, type: 'booking', text: `AI booked: ${s.title.toLowerCase()} ${dayLabel(P(date + 'T00:00')).toLowerCase()} at ${hm(s.start)}. Confirmation text sent.`, auto: true });
      S.messages.push({ id: 'M' + (++S.seq.msg), channel: 'crew', from: 'ai', at, text: 'New job booked by the AI receptionist.', job: jid });
    }
    S.leads.unshift(lead);
    S.calls.push({ id: cid, at, caller: s.caller, phone: lead.phone, duration: 95 + k * 37, outcome: s.outcome, leadId: lid, jobId: jid, summary: s.summary, transcript: s.tr.map(([who, text]) => ({ who, text })), textBack: null });
    save();
    toast(s.outcome === 'booked' ? `AI answered ${first(s.caller)}'s call and booked it. Lead added.` : `AI answered ${first(s.caller)}'s call. Lead added for you.`);
    location.hash = '#/calls/' + cid;
  }

  /* ================= JOBS ================= */
  function jobCard(j) {
    const showPhone = role() === 'owner' || S.perms.phones;
    return `<a class="jobcard ${j.status === 'done' ? 'done' : ''}" href="#/jobs/${j.id}"><time>${hm(j.start)}<small>to ${hm(j.end)}</small></time><span class="t"><b>${esc(j.title)}</b><span class="sub">${esc(j.customer)} · ${esc(j.address)}</span>
      <span class="tags">${crewAv(j.crew)}${j.status === 'done' ? `<span class="pill pill--good">${ico('check')}Done</span>` : ''}${bookedTag(j)}${showPhone && role() !== 'owner' ? `<span class="pill">${ico('phone')}${esc(j.phone)}</span>` : ''}</span></span></a>`;
  }
  VIEWS.jobs = function () {
    const t = today(), mon = NL.addDays(t, -((t.getDay() + 6) % 7) + ui.weekOff * 7);
    const days = Array.from({ length: 7 }, (_, i) => NL.addDays(mon, i));
    if (!ui.day || !days.some(d => dkey(d) === ui.day)) ui.day = days.some(d => dkey(d) === dkey(t)) ? dkey(t) : dkey(days[0]);
    const mine = Q.myJobs();
    const on = d => mine.filter(j => j.date === dkey(d)).sort((a, b) => a.start < b.start ? -1 : 1);
    const range = `${mon.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${days[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    const weekJobs = days.flatMap(on);
    const week = days.map(d => `<div class="day ${dkey(d) === dkey(t) ? 'today' : ''}"><h3><span>${d.toLocaleDateString('en-US', { weekday: 'short' })}</span><b>${d.getDate()}</b></h3>${on(d).map(j => `<a class="blk ${j.bookedBy === 'ai' ? 'ai' : ''} ${j.status === 'done' ? 'done' : ''}" href="#/jobs/${j.id}"><time>${hm(j.start)}</time><b>${esc(j.title)}</b><small>${esc(j.customer)}</small><small>${crewNames(j.crew)}</small>${bookedTag(j)}</a>`).join('')}</div>`).join('');
    const strip = days.map(d => { const n = on(d).length; return `<button type="button" class="${dkey(d) === dkey(t) ? 'today' : ''}" data-act="pick-day" data-day="${dkey(d)}" aria-pressed="${ui.day === dkey(d)}" aria-label="${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}, ${pl(n, 'job')}"><small>${d.toLocaleDateString('en-US', { weekday: 'short' })}</small><b>${d.getDate()}</b><span class="dots">${'<i></i>'.repeat(Math.min(n, 3))}</span></button>`; }).join('');
    const sel = P(ui.day + 'T00:00'), selJobs = on(sel);
    const listAll = days.filter(d => on(d).length).map(d => `<h3>${dayLabel(d, true)}</h3>${on(d).map(jobCard).join('')}`).join('') || '<p class="empty">No jobs this week.</p>';
    const aiN = weekJobs.filter(j => ['ai', 'website', 'chat'].includes(j.bookedBy)).length;
    return `<div class="ph"><div><h1>${role() === 'owner' ? 'Jobs & calendar' : 'My jobs'}</h1><p>${pl(weekJobs.length, 'appointment')} this week${aiN ? `, ${aiN} booked automatically by the AI or website` : ''}.</p></div>
      <div class="week-nav"><button type="button" class="icon-btn" data-act="week" data-d="-1" aria-label="Previous week">${ico('left')}</button><h2>${ui.weekOff === 0 ? 'This week' : ui.weekOff === 1 ? 'Next week' : ui.weekOff === -1 ? 'Last week' : range}<span class="muted" style="font-weight:500"> · ${range}</span></h2><button type="button" class="icon-btn" data-act="week" data-d="1" aria-label="Next week">${ico('right')}</button>
      <div class="seg" role="group" aria-label="View"><button type="button" data-act="jobs-view" data-v="week" aria-pressed="${ui.jobsView === 'week'}">Week</button><button type="button" data-act="jobs-view" data-v="list" aria-pressed="${ui.jobsView === 'list'}">List</button></div></div></div>
      ${ui.jobsView === 'week' ? `<div class="daystrip" role="group" aria-label="Pick a day">${strip}</div><div class="week">${week}</div>
        <section class="jobs-day-list"><h2 class="sr">${dayLabel(sel, true)}</h2><div class="joblist"><h3>${dayLabel(sel, true)}</h3>${selJobs.map(jobCard).join('') || '<p class="empty panel">No jobs this day.</p>'}</div></section>`
        : `<div class="joblist">${listAll}</div>`}`;
  };
  function jobDetail(j) {
    const l = Q.lead(j.leadId), mineJob = j.crew.includes(S.session.user);
    const showContact = role() === 'owner' || (mineJob && S.perms.phones);
    const inv = l && (l.invoiceIds || []).map(Q.inv).filter(Boolean);
    return `<div class="det"><div class="det__h"><span class="ic ic--good" style="width:42px;height:42px">${ico('cal')}</span><div style="flex:1;min-width:0"><h2 id="drawer-h">${esc(j.title)}</h2><p class="sub">${dayLabel(P(j.date + 'T00:00'), true)} · ${hm(j.start)} to ${hm(j.end)}</p></div></div>
      <div class="det__tags">${j.status === 'done' ? `<span class="pill pill--good">${ico('check')}Done</span>` : `<span class="pill pill--info">${ico('clock')}Scheduled</span>`}${bookedTag(j)}</div>
      <dl class="facts">
        <div class="full"><dt>Customer</dt><dd>${esc(j.customer)}</dd></div>
        ${showContact ? `<div><dt>Phone</dt><dd>${esc(j.phone)}</dd></div>` : ''}
        <div ${showContact ? '' : 'class="full"'}><dt>Crew</dt><dd>${crewNames(j.crew)}</dd></div>
        <div class="full"><dt>Address</dt><dd>${esc(j.address)}</dd></div>
        <div class="full"><dt>Notes</dt><dd style="font-weight:500">${esc(j.note)}</dd></div>
      </dl>
      ${can('leads') && l ? `<div class="next" style="margin-bottom:12px"><a href="#/leads/${l.id}"><span class="ic ic--orange">${ico('users')}</span><span class="t"><b>Customer record: ${esc(l.name)}</b><small>${esc(l.jobType)} · ${stageName(l.stage)}${can('revenue') ? ' · ' + money(l.value) : ''}</small></span>${ico('right', 'chev')}</a></div>` : ''}
      ${can('revenue') && inv && inv.length ? `<div class="box"><h3>${ico('dollar')}Billing</h3><p>${inv.map(i => `${i.id}: ${money(i.amount)} ${i.paidAt ? 'paid' : 'not paid yet'}`).join('<br>')}</p></div>` : ''}
      ${j.bookedAt ? `<p class="muted" style="font-size:13px;margin-bottom:12px">Booked ${when(j.bookedAt)}. Customer got a confirmation and a reminder text the day before, automatically.</p>` : ''}
      ${j.status !== 'done' && (role() === 'owner' || mineJob) ? `<div class="manual"><h3>When you're done</h3><button type="button" class="btn btn--sm" data-act="job-done" data-id="${j.id}">${ico('check')}Mark job done</button><p class="muted" style="font-size:12px;margin-top:10px">Demo: updates the job and the customer timeline only.</p></div>` : ''}
      ${role() !== 'owner' && !mineJob ? `<p class="muted" style="font-size:13px">${ico('lock')} Contact details show only for your own jobs.</p>` : ''}
    </div>`;
  }

  /* ================= REVENUE ================= */
  VIEWS.revenue = function () {
    const m = Q.months(6), cur = m[5], prev = m[4], un = Q.unpaid(), od = Q.overdue(), avg = Q.avgJob();
    const kpis = [
      ['Paid this month', money(cur.total), pl(cur.count, 'invoice')],
      ['Paid last month', money(prev.total), esc(prev.long)],
      ['Waiting to be paid', money(Q.sum(un)), od.length ? `<span style="color:var(--bad);font-weight:600">${od.length} past due</span>` : 'None late'],
      ['Average job', money(avg.avg), 'Last 6 months · ' + avg.n + ' jobs']
    ].map(([l, v, d]) => `<div class="kpi"><div class="kpi__l">${l}</div><div class="kpi__v">${v}</div><div class="kpi__d">${d}</div></div>`).join('');
    let list = S.invoices.slice().sort((a, b) => (!a.paidAt - !b.paidAt) * -1 || ((b.paidAt || b.issued) > (a.paidAt || a.issued) ? 1 : -1));
    if (ui.invFilter === 'unpaid') list = un; if (ui.invFilter === 'paid') list = list.filter(i => i.paidAt);
    const total = list.length; if (!ui.invMore) list = list.slice(0, 14);
    const rows = list.map(i => { const late = !i.paidAt && P(i.due) < today(); return `<tr data-href="#/revenue/${i.id}"><td class="id">${i.id}</td><td class="c-cust"><a href="#/revenue/${i.id}">${esc(i.customer)}</a></td><td class="c-type">${esc(i.type)}${i.kind === 'deposit' ? ' (deposit)' : ''}</td><td class="c-date">${i.paidAt ? 'Paid ' + P(i.paidAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Due ' + P(i.due + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td><td class="c-stat">${i.paidAt ? `<span class="pill pill--good">${ico('check')}Paid</span>` : late ? `<span class="pill pill--bad">${ico('alert')}${Q.daysLate(i)}d late</span>` : `<span class="pill pill--warn">${ico('clock')}Unpaid</span>`}</td><td class="amt">${money(i.amount)}</td></tr>`; }).join('');
    return `<div class="ph"><div><h1>Revenue</h1><p>Payments are matched to invoices automatically when customers pay by card or bank.</p></div></div>
      <div class="kpis kpis--4">${kpis}</div>
      <div class="rev-grid">
        <section class="panel"><div class="panel__h"><div><h2>Monthly totals</h2><p>Paid invoices, last 12 months</p></div></div><div class="panel__b">${lineChart(Q.months(12))}</div></section>
        <section class="panel"><div class="panel__h"><div><h2>Top job types</h2><p>Revenue, last 6 months</p></div></div><div class="panel__b">${hbars(Q.jobTypes(), { fmt: moneyK, hl: (r) => r === Q.jobTypes()[0] })}</div></section>
      </div>
      <section class="panel" style="overflow:hidden"><div class="panel__h"><h2>Invoices</h2><div class="chips" role="group" aria-label="Filter invoices" style="padding:0">${[['all', 'All', S.invoices.length], ['unpaid', 'Unpaid', un.length], ['paid', 'Paid', Q.paid().length]].map(([k, n, c]) => `<button type="button" class="chip" data-act="inv-filter" data-k="${k}" aria-pressed="${ui.invFilter === k}">${n} <span class="n">${c}</span></button>`).join('')}</div></div>
        <table class="inv"><thead><tr><th>Invoice</th><th>Customer</th><th>Job</th><th>Date</th><th>Status</th><th style="text-align:right">Amount</th></tr></thead><tbody>${rows}</tbody></table>
        ${total > list.length ? `<div style="padding:12px 16px;border-top:1px solid var(--line)"><button type="button" class="btn btn--sm" data-act="inv-more">Show all ${total}</button></div>` : ''}
      </section>`;
  };
  function invDetail(i) {
    const late = !i.paidAt && P(i.due) < today(), l = i.leadId && Q.lead(i.leadId);
    return `<div class="det"><div class="det__h"><span class="ic ${i.paidAt ? 'ic--good' : late ? 'ic--bad' : 'ic--warn'}" style="width:42px;height:42px">${ico('dollar')}</span><div style="flex:1;min-width:0"><h2 id="drawer-h">${money(i.amount)}</h2><p class="sub">${i.id} · ${esc(i.customer)}</p></div></div>
      <div class="det__tags">${i.paidAt ? `<span class="pill pill--good">${ico('check')}Paid</span><span class="auto">${ico('zap')}Payment matched automatically</span>` : late ? `<span class="pill pill--bad">${ico('alert')}${pl(Q.daysLate(i), 'day')} late</span><span class="auto">${ico('zap')}Reminder texts sent automatically</span>` : `<span class="pill pill--warn">${ico('clock')}Unpaid</span>`}</div>
      <dl class="facts"><div><dt>Job</dt><dd>${esc(i.type)}${i.kind === 'deposit' ? ' (deposit)' : ''}</dd></div><div><dt>Sent</dt><dd>${P(i.issued + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</dd></div>
        <div><dt>Due</dt><dd>${P(i.due + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</dd></div><div><dt>${i.paidAt ? 'Paid' : 'Payment'}</dt><dd>${i.paidAt ? when(i.paidAt) + ' · ' + esc(i.method) : 'Waiting'}</dd></div></dl>
      ${l ? `<div class="next" style="margin-bottom:12px"><a href="#/leads/${l.id}"><span class="ic ic--orange">${ico('users')}</span><span class="t"><b>Customer record: ${esc(l.name)}</b><small>${esc(l.phone)} · ${esc(l.address)}</small></span>${ico('right', 'chev')}</a></div>` : ''}
      ${!i.paidAt ? `<div class="manual"><h3>Optional</h3><div class="manual__btns"><button type="button" class="btn btn--sm" data-act="inv-paid" data-id="${i.id}">${ico('check')}Mark paid (check or cash)</button><button type="button" class="btn btn--sm" data-act="inv-remind" data-id="${i.id}">${ico('send')}Resend payment link</button></div><p class="muted" style="font-size:12px;margin-top:10px">Demo: nothing is sent and no money moves.</p></div>` : ''}
    </div>`;
  }

  /* ================= TEAM CHAT ================= */
  function msgHtml(m, hl) {
    const p = Q.person(m.from), j = m.job && Q.job(m.job);
    const canSeeJob = j && (role() === 'owner' || j.crew.includes(S.session.user) || true);
    return `<div class="msg ${hl ? 'hl' : ''}" id="msg-${m.id}"><span class="av av--${p.id}">${p.id === 'ai' ? ico('zap') : p.initials}</span><div class="t"><div class="who"><b>${esc(p.name)}</b><small>${when(m.at)}</small>${p.id === 'ai' ? `<span class="auto">${ico('zap')}Automatic</span>` : ''}</div><p>${esc(m.text)}</p>
      ${canSeeJob ? `<a class="jobchip" href="#/jobs/${j.id}">${ico('cal')}<span><b>${esc(j.title)}</b> · ${esc(j.customer)} · ${dayLabel(P(j.date + 'T00:00'))} ${hm(j.start)}</span></a>` : ''}</div></div>`;
  }
  VIEWS.team = function (id) {
    if (id) { const m = S.messages.find(x => x.id === id); if (m) ui.channel = m.channel; }
    const ch = ui.channel, msgs = S.messages.filter(m => m.channel === ch).sort((a, b) => a.at < b.at ? -1 : 1);
    const att = ui.attach && Q.job(ui.attach);
    const pickable = Q.myJobs().filter(j => P(j.date + 'T00:00') >= NL.addDays(today(), -1)).sort((a, b) => (a.date + a.start) < (b.date + b.start) ? -1 : 1);
    return `<div class="ph"><div><h1>Team chat</h1><p>${esc(NL.TEAM[0].name.split(' ')[0])}, Tony, Jake and Maria. New bookings post here on their own.</p></div></div>
      <div class="chat-wrap">
        <div class="chips channels" role="group" aria-label="Channels">${[['crew', 'crew'], ['office', 'office']].map(([k, n]) => `<button type="button" class="chip" data-act="channel" data-k="${k}" aria-pressed="${ch === k}">${ico('chat')}#${n}</button>`).join('')}</div>
        <section class="panel chat" aria-label="#${ch} messages">
          <div class="msgs" id="msgs">${msgs.map(m => msgHtml(m, m.id === id)).join('')}</div>
          <form class="composer" id="composer">
            ${att ? `<div class="attach"><span class="attached">${ico('cal')}${esc(att.title)} · ${esc(att.customer)}<button type="button" data-act="detach" aria-label="Remove job">${ico('x')}</button></span></div>` : ''}
            ${ui.attachOpen ? `<div class="attach-list" role="listbox" aria-label="Pick a job to mention">${pickable.map(j => `<button type="button" data-act="attach" data-id="${j.id}">${ico('cal')}<span><b>${esc(j.title)}</b> · ${esc(j.customer)} · ${dayLabel(P(j.date + 'T00:00'))} ${hm(j.start)}</span></button>`).join('')}</div>` : ''}
            <div class="composer__row">
              <button type="button" class="icon-btn" data-act="attach-open" aria-expanded="${ui.attachOpen}" aria-label="Mention a job" title="Mention a job">${ico('cal')}</button>
              <label class="sr" for="msg-in">Message #${ch}</label><textarea id="msg-in" rows="1" placeholder="Message #${ch}"></textarea>
              <button class="send" type="submit" aria-label="Send">${ico('send')}</button>
            </div>
          </form>
        </section>
      </div>`;
  };
  AFTER.team = id => { const box = $('#msgs'); if (!box) return; const h = id && $('#msg-' + id); if (h) h.scrollIntoView({ block: 'center' }); else box.scrollTop = box.scrollHeight; };

  /* ================= ASK AI ================= */
  VIEWS.ask = function () {
    const lastMonth = Q.months(2)[0].long.split(' ')[0];
    const chips = role() === 'owner' || S.perms.revenue
      ? ['How many leads this week?', 'Who should I call back first?', `How much did we make in ${lastMonth}?`, "What's on tomorrow?", 'Who still owes us money?', 'Where do our leads come from?']
      : ["What's on tomorrow?", 'What are my jobs this week?', "What's on today?", 'How much did we make this month?'];
    const log = S.ai.map(x => `<div class="q">${esc(x.q)}</div><div class="a"><span class="av av--ai">${ico('spark')}</span><div class="a__b">${x.a}</div></div>`).join('');
    return `<div class="ph"><div><h1>Ask AI</h1><p>Ask about your business in plain words. Answers come from your own numbers.</p></div>${S.ai.length ? '<button type="button" class="btn btn--sm" data-act="ai-clear">Clear chat</button>' : ''}</div>
      <section class="panel ask" aria-label="Business assistant">
        <div class="ask__log" id="ask-log" aria-live="polite">
          ${S.ai.length ? '' : `<div class="ask__intro"><span class="av av--ai" style="width:40px;height:40px">${ico('spark')}</span><h2>Hi ${esc(first(meP().name))}. What do you want to know?</h2><p>Try one of the questions below, or type your own: leads, calls, jobs, quotes, revenue or a customer's name.</p></div>`}
          ${log}${ui.thinking ? `<div class="q">${esc(ui.thinking)}</div><div class="a"><span class="av av--ai">${ico('spark')}</span><div class="a__b"><span class="typing" aria-label="Thinking"><i></i><i></i><i></i></span></div></div>` : ''}
        </div>
        <div class="ask__foot">
          <div class="ask__chips" role="group" aria-label="Suggested questions">${chips.map(c => `<button type="button" class="chip" data-act="ask-chip" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>
          <form class="composer__row" id="ask-form"><label class="sr" for="ask-in">Ask a question</label><textarea id="ask-in" rows="1" placeholder="Ask about leads, jobs, money…" style="flex:1;min-width:0;min-height:46px;padding:12px;border:1px solid var(--line-2);border-radius:11px;background:var(--panel);font-size:15px;resize:none"></textarea><button class="send" type="submit" aria-label="Ask" style="width:46px;height:46px;border-radius:11px;border:0;background:var(--slate);color:#fff;display:grid;place-items:center">${ico('send')}</button></form>
          <p class="ask__note">In the real version this is connected to your live data.</p>
        </div>
      </section>`;
  };
  AFTER.ask = () => { const l = $('#ask-log'); if (l) l.scrollTop = l.scrollHeight; };
  function ask(q) {
    q = String(q).trim().slice(0, 300); if (!q || ui.thinking) return;
    ui.thinking = q; render();
    setTimeout(() => {
      let a; try { a = window.NLAI.answer(q); } catch (e) { a = '<p>Sorry, I could not work that out.</p>'; }
      S.ai.push({ q, a }); ui.thinking = false; save(); render();
      const inp = $('#ask-in'); if (inp && matchMedia('(min-width:1024px)').matches) inp.focus();
    }, 420);
  }

  /* ================= SETTINGS ================= */
  VIEWS.settings = function () {
    const P2 = [
      ['calls', 'Calls from the AI receptionist', 'Call list, summaries and transcripts.'],
      ['leads', 'Leads and the sales pipeline', 'All customers and quotes, not just their own jobs.'],
      ['revenue', 'Revenue and invoices', 'Money in, unpaid invoices and job values.'],
      ['ai', 'Ask AI', 'Questions about their own schedule. Money questions follow the setting above.'],
      ['phones', 'Customer phone numbers on their jobs', 'So they can call when they are on the way.']
    ];
    return `<div class="ph"><div><h1>Settings</h1><p>Who can see what. Changes apply right away.</p></div></div>
      <div class="set-grid">
        <section class="panel"><div class="panel__h"><div><h2>Team</h2><p>Everyone signs in with their own login</p></div></div><ul class="mem">
          ${NL.TEAM.filter(t => t.id !== 'ai').map(t => `<li><span class="av av--${t.id}">${t.initials}</span><span class="t"><b>${esc(t.name)}</b><small>${esc(t.role)}</small></span><span class="pill ${t.id === 'erik' ? 'pill--info' : ''}">${t.id === 'erik' ? 'Owner (admin)' : 'Employee'}</span></li>`).join('')}
        </ul></section>
        <section class="panel"><div class="panel__h"><div><h2>What employees can see</h2><p>Owners always see everything</p></div></div><ul class="perm">
          ${P2.map(([k, n, d]) => `<li><span class="t"><b id="p-${k}">${n}</b><small>${d}</small></span><button type="button" class="switch" role="switch" aria-checked="${!!S.perms[k]}" aria-labelledby="p-${k}" data-act="perm" data-k="${k}"></button></li>`).join('')}
          <li><span class="t"><b>Their own jobs and calendar</b><small>Always on</small></span><button type="button" class="switch" role="switch" aria-checked="true" disabled aria-label="Their own jobs, always on"></button></li>
          <li><span class="t"><b>Team chat</b><small>Always on</small></span><button type="button" class="switch" role="switch" aria-checked="true" disabled aria-label="Team chat, always on"></button></li>
        </ul><p class="muted" style="font-size:12.5px;padding:0 16px 14px">Tip: switch to "Employee" in the dark demo bar to see Tony's view.</p></section>
        <section class="panel"><div class="panel__h"><div><h2>Connected</h2><p>What feeds this dashboard (demo)</p></div></div><ul class="conn">
          ${[['phone', 'good', 'AI receptionist', 'Answers (763) 555-0100 day and night'], ['globe', 'good', 'Website booking + chat', NL.BIZ + ' website'], ['text', 'good', 'Texting', 'Missed-call text back and reminders'], ['dollar', 'good', 'Payments', 'Card and bank payments matched to invoices']].map(([i, c, n, d]) => `<li><span class="ic ic--${c}">${ico(i)}</span><span class="t"><b>${n}</b><small>${d}</small></span><span class="pill pill--good">${ico('check')}On</span></li>`).join('')}
        </ul></section>
        <section class="panel"><div class="panel__h"><div><h2>Account</h2><p>Signed in as ${esc(meP().name)}</p></div></div><div class="panel__b"><button type="button" class="btn btn--sm" data-act="signout">${ico('out-door')}Sign out</button></div></section>
      </div>`;
  };

  /* ---------- drawer / layers ---------- */
  let drawerKey = null, layerTimer = null;
  function openDrawer(html, key, label) {
    const d = $('#drawer'), same = drawerKey === key && !d.hidden, y = d.scrollTop;
    const [kind] = key.split(':');
    d.innerHTML = `<div class="drawer__bar"><i class="drawer__grip"></i><span>${label || { lead: 'Customer', job: 'Appointment', inv: 'Invoice', call: 'Call' }[kind]}</span><button type="button" class="icon-btn" data-act="close" aria-label="Close">${ico('x')}</button></div>${html}`;
    if (same) { d.scrollTop = y; return; }
    drawerKey = key;
    clearTimeout(layerTimer);
    d.hidden = false; $('#scrim').hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => { d.classList.add('on'); $('#scrim').classList.add('on'); }));
    d.scrollTop = 0;
    setTimeout(() => { const c = $('[data-act=close]', d); if (c && !d.contains(document.activeElement)) c.focus({ preventScroll: true }); }, 60);
  }
  function closeDrawer() {
    const d = $('#drawer'); if (d.hidden) return;
    drawerKey = null; d.classList.remove('on'); $('#scrim').classList.remove('on');
    clearTimeout(layerTimer); layerTimer = setTimeout(() => { d.hidden = true; if ($('#sheet').hidden) $('#scrim').hidden = true; }, 320);
  }
  function openLayer(sh) { clearTimeout(layerTimer); sh.hidden = false; $('#scrim').hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => { sh.classList.add('on'); $('#scrim').classList.add('on'); })); }
  function closeSheet() { const sh = $('#sheet'); if (sh.hidden) return; sh.classList.remove('on'); if ($('#drawer').hidden) $('#scrim').classList.remove('on'); setTimeout(() => { sh.hidden = true; if ($('#drawer').hidden) $('#scrim').hidden = true; }, 300); }
  function closeLayers(instant) { closeSheet(); if (instant) { $('#drawer').hidden = true; $('#drawer').classList.remove('on'); $('#scrim').hidden = true; drawerKey = null; } else closeDrawer(); }
  function closeToBase() { const r = route(); closeSheet(); if (r.id) location.hash = '#/' + r.page; else closeDrawer(); }

  let toastT;
  function toast(msg) { const t = $('#toast'); t.innerHTML = ico('zap') + '<span>' + esc(msg) + '</span>'; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }

  /* ---------- global search ---------- */
  function searchIndex() {
    const out = [];
    if (can('leads')) S.leads.forEach(l => out.push({ g: 'Customers', href: '#/leads/' + l.id, icon: 'users', title: l.name, sub: `${l.jobType} · ${stageName(l.stage)} · ${l.address}`, hay: [l.name, l.phone, l.address, l.jobType, l.note, NL.SOURCES[l.source]] }));
    if (can('calls')) S.calls.forEach(c => out.push({ g: 'Calls', href: '#/calls/' + c.id, icon: OUT[c.outcome][2], title: `${c.caller} · ${OUT[c.outcome][0]}`, sub: when(c.at) + ' · ' + c.summary, hay: [c.caller, c.phone, c.summary, ...c.transcript.map(t => t.text), ...(c.textBack || []).map(t => t.text)] }));
    Q.myJobs().forEach(j => out.push({ g: 'Jobs', href: '#/jobs/' + j.id, icon: 'cal', title: `${j.title} · ${j.customer}`, sub: `${dayLabel(P(j.date + 'T00:00'))} ${hm(j.start)} · ${j.address}`, hay: [j.title, j.customer, j.address, j.type, j.crew.map(c => Q.person(c).name).join(' '), role() === 'owner' || S.perms.phones ? j.phone : ''] }));
    if (can('revenue')) S.invoices.forEach(i => out.push({ g: 'Invoices', href: '#/revenue/' + i.id, icon: 'dollar', title: `${i.id} · ${i.customer}`, sub: `${money(i.amount)} · ${i.type} · ${i.paidAt ? 'Paid' : 'Unpaid'}`, hay: [i.id, i.customer, i.type, String(i.amount), money(i.amount)] }));
    S.messages.forEach(m => out.push({ g: 'Team chat', href: '#/team/' + m.id, icon: 'chat', title: `${Q.person(m.from).name} in #${m.channel}`, sub: m.text, hay: [m.text, Q.person(m.from).name] }));
    return out;
  }
  function hilite(text, q) { const s = esc(text), i = s.toLowerCase().indexOf(esc(q).toLowerCase()); return i < 0 ? s : s.slice(0, i) + '<mark>' + s.slice(i, i + esc(q).length) + '</mark>' + s.slice(i + esc(q).length); }
  function snippet(hay, q) { const h = hay.find(x => x && x.toLowerCase().includes(q)); if (!h) return null; const i = h.toLowerCase().indexOf(q), a = Math.max(0, i - 50); return (a ? '…' : '') + h.slice(a, i + q.length + 70) + (i + q.length + 70 < h.length ? '…' : ''); }
  let sel = -1;
  function runSearch() {
    const inp = $('#q'), box = $('#results'), q = inp.value.trim().toLowerCase();
    sel = -1;
    if (!q) {
      box.innerHTML = `<p class="res-empty">Search anything: a name, street, phone number, invoice number or a word someone said on a call. Try <b>${PKS ? esc(PKS.searchWord) : 'hail'}</b>, <b>Andover</b> or <b>${can('revenue') ? 'INV-' + (1001 + S.invoices.length - 3) : 'Sundberg'}</b>.</p>`;
      box.hidden = false; inp.setAttribute('aria-expanded', 'true'); return;
    }
    const groups = {};
    searchIndex().forEach(r => {
      const titleHit = r.title.toLowerCase().includes(q);
      const sn = titleHit ? null : snippet(r.hay, q);
      if (!titleHit && !sn) return;
      (groups[r.g] = groups[r.g] || []).push({ ...r, sn, rank: titleHit ? 0 : 1 });
    });
    const names = Object.keys(groups);
    box.innerHTML = names.length ? names.map(g => `<div class="res-g"><h3>${g} <span class="muted">(${groups[g].length})</span></h3>${groups[g].sort((a, b) => a.rank - b.rank).slice(0, 5).map(r => `<a class="res" role="option" href="${r.href}"><span class="ic">${ico(r.icon)}</span><span style="min-width:0"><b>${hilite(r.title, q)}</b><small>${r.sn ? hilite(r.sn, q) : esc(r.sub)}</small></span></a>`).join('')}</div>`).join('')
      : `<p class="res-empty">No matches for <b>${esc(inp.value.trim())}</b>.${role() === 'crew' ? ' You can only search your own jobs and the team chat.' : ''}</p>`;
    box.hidden = false; inp.setAttribute('aria-expanded', 'true');
  }
  function closeSearch(clear) { const box = $('#results'); box.hidden = true; $('#q').setAttribute('aria-expanded', 'false'); if (clear) $('#q').value = ''; }
  function placeResults() { const box = $('#results'); if (!matchMedia('(min-width:1024px)').matches) box.style.top = ($('.top').getBoundingClientRect().bottom - 10) + 'px'; else box.style.top = ''; }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-act]');
    const inSearch = e.target.closest('#search');
    if (!inSearch) closeSearch(false);
    if (e.target.closest('.res')) closeSearch(true);
    const href = e.target.closest('[data-href]');
    if (href && !a && !e.target.closest('a')) { location.hash = href.dataset.href; return; }
    if (e.target.id === 'scrim') { closeToBase(); return; }
    if (e.target.closest('#sheet a')) closeSheet();
    if (!a) return;
    const act = a.dataset.act, id = a.dataset.id;
    const L = id && Q.lead(id);
    switch (act) {
      case 'close': closeToBase(); break;
      case 'more': moreSheet(); break;
      case 'signout': S.session = null; save(); closeLayers(true); location.hash = '#/today'; render(); break;
      case 'plan-book': { const n = a.dataset.name; if (!S.plan.booked.includes(n)) S.plan.booked.push(n); save(); render(); toast('Booking text sent to ' + first(n) + ' (demo: nothing was sent)'); break; }
      case 'plan-invite': { const { others } = planPeople(), add = others.map(o => o.name).filter(n => !S.plan.invited.includes(n)); S.plan.invited.push(...add); save(); render(); toast(pl(add.length, 'invite') + ' queued (demo: nothing was sent)'); break; }
      case 'nav-stage': e.preventDefault(); ui.stage = a.dataset.stage; ui.move = null; if (route().page !== 'leads' || route().id) location.hash = '#/leads'; else render(); break;
      case 'stage-tab': ui.stage = a.dataset.stage; ui.move = null; render(); break;
      case 'move-open': ui.move = ui.move === id ? null : id; render(); break;
      case 'move': moveLead(id, a.dataset.stage, a.closest('.drawer') ? '' : ''); if (!a.closest('.drawer')) ui.stage = a.dataset.stage; render(); break;
      case 'call-filter': ui.callFilter = a.dataset.k; render(); break;
      case 'sim-call': simulateCall(); break;
      case 'week': ui.weekOff += +a.dataset.d; ui.day = null; render(); break;
      case 'pick-day': ui.day = a.dataset.day; render(); break;
      case 'jobs-view': ui.jobsView = a.dataset.v; render(); break;
      case 'inv-filter': ui.invFilter = a.dataset.k; ui.invMore = false; render(); break;
      case 'inv-more': ui.invMore = true; render(); break;
      case 'channel': ui.channel = a.dataset.k; ui.attach = null; ui.attachOpen = false; if (route().id) location.hash = '#/team'; else render(); break;
      case 'attach-open': ui.attachOpen = !ui.attachOpen; render(); break;
      case 'attach': ui.attach = id; ui.attachOpen = false; render(); $('#msg-in') && $('#msg-in').focus(); break;
      case 'detach': ui.attach = null; render(); break;
      case 'ask-chip': ask(a.dataset.q); break;
      case 'ai-clear': S.ai = []; save(); render(); break;
      case 'perm': S.perms[a.dataset.k] = !S.perms[a.dataset.k]; save(); render(); toast('Employees ' + (S.perms[a.dataset.k] ? 'can now see: ' : 'can no longer see: ') + $('#p-' + a.dataset.k).textContent); break;
      case 'compose-cancel': ui.compose = null; render(); break;
      case 'lead-call': if (L) { logLead(L, { type: 'call', text: `You called ${first(L.name)} from the app. (Demo: no real call.)`, auto: false }); if (L.stage === 'new') { L.stage = 'contacted'; logLead(L, { type: 'stage', text: 'Moved to Contacted automatically after your call.', auto: true }); } save(); render(); toast('Call logged on ' + L.name + "'s timeline"); } break;
      case 'lead-text': ui.compose = { id, kind: 'text' }; render(); setTimeout(() => { const t = $('#c-text'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 30); break;
      case 'lead-quote': ui.compose = { id, kind: 'quote' }; render(); setTimeout(() => $('#c-amt') && $('#c-amt').focus(), 30); break;
      case 'job-done': { const j = Q.job(id); if (j) { j.status = 'done'; const l = Q.lead(j.leadId); if (l) logLead(l, { type: 'job', text: `${j.title} marked done by ${first(meP().name)}.`, auto: false }); S.messages.push({ id: 'M' + (++S.seq.msg), channel: 'crew', from: 'ai', at: NL.stamp(now()), text: `${first(meP().name)} marked a job done.`, job: j.id }); save(); render(); toast('Job marked done'); } break; }
      case 'inv-paid': { const i = Q.inv(id); if (i) { i.paidAt = NL.stamp(now()); i.method = 'Check'; const l = i.leadId && Q.lead(i.leadId); if (l) logLead(l, { type: 'payment', text: `Paid: ${money(i.amount)} (check, ${i.id}). Marked by hand.`, auto: false }); save(); render(); toast(`${i.id} marked paid`); } break; }
      case 'inv-remind': { const i = Q.inv(id); if (i) { const l = i.leadId && Q.lead(i.leadId); if (l) logLead(l, { type: 'text', text: `Payment link for ${i.id} sent again by text.`, auto: false }); save(); render(); toast('Payment link sent again (demo)'); } break; }
    }
  });
  document.addEventListener('keydown', e => {
    const tgt = e.target;
    if (e.key === 'Escape') { if (!$('#results').hidden) { closeSearch(false); $('#q').blur(); return; } closeToBase(); return; }
    if (e.key === '/' && !/INPUT|TEXTAREA/.test(tgt.tagName) && S.session) { e.preventDefault(); $('#q').focus(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && tgt.matches('.card__open')) { e.preventDefault(); location.hash = tgt.dataset.href; return; }
    if (tgt.id === 'q') {
      const items = $$('#results .res');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((x, i) => x.setAttribute('aria-selected', String(i === sel))); items[sel].scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter') { const it = items[sel < 0 ? 0 : sel]; if (it) { e.preventDefault(); location.hash = it.getAttribute('href'); closeSearch(true); tgt.blur(); } }
    }
    if (e.key === 'Enter' && !e.shiftKey && (tgt.id === 'msg-in' || tgt.id === 'ask-in')) { e.preventDefault(); tgt.form.requestSubmit(); }
  });
  document.addEventListener('submit', e => {
    const f = e.target;
    if (f.id === 'composer') {
      e.preventDefault(); const t = $('#msg-in'), text = t.value.trim();
      if (!text && !ui.attach) return;
      S.messages.push({ id: 'M' + (++S.seq.msg), channel: ui.channel, from: S.session.user, at: NL.stamp(new Date() > now() ? new Date() : now()), text: text.slice(0, 1000), job: ui.attach });
      ui.attach = null; ui.attachOpen = false; save(); render(); const inp = $('#msg-in'); if (inp) inp.focus();
    } else if (f.id === 'ask-form') {
      e.preventDefault(); const t = $('#ask-in'); ask(t.value);
    } else if (f.dataset.form === 'text') {
      e.preventDefault(); const l = Q.lead(f.dataset.id), v = $('#c-text').value.trim(); if (!l || !v) return;
      logLead(l, { type: 'text', text: `You texted: "${v.slice(0, 300)}"`, auto: false }); ui.compose = null; save(); render(); toast('Text logged (demo: nothing was sent)');
    } else if (f.dataset.form === 'goals') {
      e.preventDefault(); const g = {}; GOALS.forEach(([k]) => { const v = Math.round(+String(f.elements[k].value).replace(/[^\d.]/g, '')); g[k] = v > 0 ? v : 1; });
      S.goals = g; save(); render(); toast('Goals saved');
    } else if (f.dataset.form === 'quote') {
      e.preventDefault(); const l = Q.lead(f.dataset.id), v = Math.round(+String($('#c-amt').value).replace(/[^\d.]/g, '')); if (!l || !v) return;
      l.value = v; logLead(l, { type: 'quote', text: 'Quote sent: ' + money(v), auto: false }); l.quoteAt = NL.stamp(now());
      if (['new', 'contacted'].includes(l.stage)) l.stage = 'quote';
      ui.compose = null; save(); render(); toast('Quote logged. Follow-up texts will go out on their own.');
    }
  });
  document.addEventListener('change', e => {
    const k = e.target.dataset && e.target.dataset.todo; if (!k) return;
    if (e.target.checked) S.done[k] = true; else delete S.done[k];
    save(); render(); if (e.target.checked) toast('Nice. Marked done.');
  });
  let noteT;
  document.addEventListener('input', e => {
    if (e.target.id === 'q') { placeResults(); runSearch(); }
    if (e.target.dataset.note) { const l = Q.lead(e.target.dataset.note); if (!l) return; l.note = e.target.value.slice(0, 2000); clearTimeout(noteT); noteT = setTimeout(() => { save(); const s = $('#saved'); if (s) { s.classList.add('on'); setTimeout(() => s.classList.remove('on'), 1200); } }, 400); }
    if (e.target.matches('#msg-in, #ask-in')) { e.target.style.height = 'auto'; e.target.style.height = Math.min(140, e.target.scrollHeight) + 'px'; }
  });
  document.addEventListener('focusin', e => { if (e.target.id === 'q') { placeResults(); runSearch(); } });

  // drag and drop on the board (desktop)
  let dragId = null;
  document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('.card[data-lead]'); if (!c) return; dragId = c.dataset.lead; c.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) { /* ignore */ } });
  document.addEventListener('dragend', e => { const c = e.target.closest && e.target.closest('.card'); if (c) c.classList.remove('dragging'); $$('.col__list.over').forEach(x => x.classList.remove('over')); });
  document.addEventListener('dragover', e => { const col = e.target.closest && e.target.closest('.col__list'); if (!col || !dragId) return; e.preventDefault(); $$('.col__list.over').forEach(x => x !== col && x.classList.remove('over')); col.classList.add('over'); });
  document.addEventListener('drop', e => { const col = e.target.closest && e.target.closest('.col__list'); if (!col) return; e.preventDefault(); const id = dragId || e.dataTransfer.getData('text/plain'); dragId = null; col.classList.remove('over'); if (id) moveLead(id, col.dataset.stage); });

  // demo bar
  $$('.demo-bar [data-role]').forEach(b => b.addEventListener('click', () => {
    if (!S.session || role() !== b.dataset.role) {
      S.session = { role: b.dataset.role, user: b.dataset.role === 'owner' ? 'erik' : 'tony' }; save();
      const r = route(); if (!can(r.page)) location.hash = '#/today';
      closeLayers(true); render();
      toast(b.dataset.role === 'owner' ? 'Now viewing as ' + NL.TEAM[0].name.split(' ')[0] + ' (owner)' : 'Now viewing as Tony (employee)');
    }
  }));
  $('#reset').addEventListener('click', () => {
    const sess = S.session;
    try { localStorage.removeItem(NL.KEY); localStorage.removeItem(NL.INBOX); } catch (e) { /* ignore */ }
    S = NL.seed(); S.session = sess; Object.assign(ui, { stage: 'new', move: null, callFilter: 'all', weekOff: 0, day: null, invFilter: 'all', invMore: false, channel: 'crew', attach: null, attachOpen: false, compose: null, thinking: false });
    save(); closeLayers(true); render(); toast('Demo reset to the starting sample data');
  });

  // new bookings from the website (other tab) show up right away
  window.addEventListener('storage', e => { if (e.key === NL.INBOX) importInbox(true); });
  window.addEventListener('focus', () => importInbox(true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) importInbox(true); });
  (function fold() {
    const b = $('#fold'); if (!b) return;
    const set = on => { document.documentElement.classList.toggle('side-mini', on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Expand menu' : 'Shrink menu'); b.title = b.getAttribute('aria-label'); };
    let on = false; try { on = localStorage.getItem('prxy-side-mini') === '1'; } catch (e) { /* ignore */ }
    set(on);
    b.addEventListener('click', () => { on = !on; set(on); try { localStorage.setItem('prxy-side-mini', on ? '1' : '0'); } catch (e) { /* ignore */ } });
  })();
  window.addEventListener('hashchange', () => { ui.compose = ui.compose && route().id === ui.compose.id ? ui.compose : null; ui.move = null; closeSheet(); render(); });
  window.addEventListener('resize', () => { if (!$('#results').hidden) placeResults(); });

  load();
  render();
})();
