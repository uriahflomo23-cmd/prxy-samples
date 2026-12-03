/* "Ask AI" for the demo: no API key, so it reads the question with simple keyword rules
   and computes the answer from the same demo data the dashboard shows. */
(function () {
  'use strict';
  const NL = window.NL;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const pl = (n, w, p) => n + ' ' + (n === 1 ? w : (p || w + 's'));
  const P = s => NL.parse(s);
  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const SHORT = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const hm = s => P('2000-01-01T' + s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const dayName = d => { const n = Math.round((new Date(d).setHours(0, 0, 0, 0) - NL.midnight()) / 864e5); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }); };
  const link = (href, text) => `<a href="${href}">${esc(text)}</a>`;
  const src = t => `<span class="src">${t}</span>`;

  function answer(raw) {
    const Q = window.NLQ, S = Q.S, owner = Q.role() === 'owner';
    const q = ' ' + raw.toLowerCase().replace(/[’`]/g, "'").replace(/[?!.,]/g, ' ') + ' ';
    const has = re => re.test(q);
    const canMoney = owner || S.perms.revenue, canLeads = owner || S.perms.leads, canCalls = owner || S.perms.calls;
    const deny = what => `<p>That one is owner-only. ${NL.TEAM[0].name.split(' ')[0]} decides who sees ${what} in Settings &rarr; Team.</p><p>I can help with your jobs and schedule, for example "What's on tomorrow?"</p>`;
    const me = S.session.user;

    /* a customer by name */
    const words = q.split(/\s+/);
    const firstCount = {}; S.leads.forEach(l => { const f = l.name.split(' ')[0].toLowerCase(); firstCount[f] = (firstCount[f] || 0) + 1; });
    const lead = S.leads.find(l => {
      const n = l.name.toLowerCase(), [f, ...r] = n.split(' '), last = r.join(' ');
      return q.includes(' ' + n + ' ') || (last.length > 3 && words.includes(last)) || (f.length > 3 && firstCount[f] === 1 && words.includes(f) && !has(/\bmark (it|as)\b/));
    });
    if (lead) {
      if (!canLeads) {
        const js = S.jobs.filter(j => j.leadId === lead.id && j.crew.includes(me));
        if (!js.length) return deny('customer records');
        return `<p>${esc(lead.name)} is on your schedule:</p><ul>${js.map(j => `<li>${link('#/jobs/' + j.id, j.title)}, ${dayName(P(j.date + 'T00:00'))} at ${hm(j.start)}. ${esc(j.address)}${S.perms.phones ? ', ' + esc(j.phone) : ''}.</li>`).join('')}</ul>`;
      }
      const stage = NL.STAGES.find(s => s[0] === lead.stage)[1];
      const js = (lead.jobIds || []).map(Q.job).filter(Boolean).filter(j => j.status === 'scheduled');
      const inv = (lead.invoiceIds || []).map(Q.inv).filter(Boolean);
      const lastE = lead.timeline[lead.timeline.length - 1];
      let h = `<p>${link('#/leads/' + lead.id, lead.name)}: ${esc(lead.jobType.toLowerCase())}${canMoney ? ', about ' + money(lead.value) : ''}. Stage: <b>${stage}</b>. Came in ${dayName(P(lead.created))} from ${esc(lead.bookedVia ? 'a website booking' : NL.SOURCES[lead.source].toLowerCase())}.</p>`;
      if (js.length) h += `<p>Next appointment: ${link('#/jobs/' + js[0].id, js[0].title)} ${dayName(P(js[0].date + 'T00:00'))} at ${hm(js[0].start)}.</p>`;
      if (canMoney && inv.length) h += `<p>${inv.map(i => `${i.id}: ${money(i.amount)} ${i.paidAt ? 'paid' : '<b>not paid yet</b>'}`).join('; ')}.</p>`;
      if (lastE) h += `<p>Last update: ${esc(lastE.text)}</p>`;
      return h + src('From the customer record and timeline');
    }

    /* who owes money */
    if (has(/\b(owe|owes|owing|unpaid|outstanding|overdue|past due|late (invoice|payment)|hasn't paid|haven't paid|not paid)/)) {
      if (!canMoney) return deny('invoices');
      const un = Q.unpaid(), od = Q.overdue();
      if (!un.length) return '<p>Nobody. Every invoice is paid.</p>';
      return `<p><span class="big">${money(Q.sum(un))}</span>is waiting to be paid across ${pl(un.length, 'invoice')}${od.length ? `, and ${od.length} ${od.length === 1 ? 'is' : 'are'} past due` : ''}:</p>
        <ul>${un.map(i => { const late = Q.daysLate(i); return `<li>${link('#/revenue/' + i.id, i.customer)} owes ${money(i.amount)} (${esc(i.type.toLowerCase())}${i.kind === 'deposit' ? ' deposit' : ''}) · ${late > 0 ? `<b>${pl(late, 'day')} late</b>` : 'due ' + dayName(P(i.due + 'T00:00'))}</li>`; }).join('')}</ul>
        <p>Reminder texts with a payment link go out automatically.</p>` + src(`From ${pl(S.invoices.length, 'invoice')}`);
    }

    /* revenue for a period */
    const monthIdx = MONTHS.findIndex((m, i) => q.includes(' ' + m + ' ') || q.includes(' ' + SHORT[i] + ' '));
    if (has(/\b(make|made|revenue|earn|earned|bring in|brought in|sales|income|money|collect|collected|take in|took in|paid)\b/) && !has(/\b(lead|call)s?\b/)) {
      if (!canMoney) return deny('revenue');
      const t = NL.midnight();
      if (has(/\b(this year|year so far|ytd|so far this year|whole year|in \d{4})\b/)) {
        const y = t.getFullYear(), l = Q.paid().filter(i => P(i.paidAt).getFullYear() === y);
        return `<p>So far in ${y} you've been paid</p><span class="big">${money(Q.sum(l))}</span><p>from ${pl(l.length, 'invoice')}. Best month: ${(() => { const ms = Q.months(t.getMonth() + 1); const b = ms.reduce((a, c) => c.total > a.total ? c : a); return `${esc(b.long)} at ${money(b.total)}`; })()}.</p>` + src('Paid invoices, January to today');
      }
      let y = t.getFullYear(), m = t.getMonth(), label = 'this month', partial = true;
      if (monthIdx >= 0) { m = monthIdx; if (m > t.getMonth()) y--; partial = m === t.getMonth() && y === t.getFullYear(); label = 'in ' + MONTHS[m][0].toUpperCase() + MONTHS[m].slice(1) + (y !== t.getFullYear() ? ' ' + y : ''); }
      else if (has(/\blast month\b/)) { const d = new Date(y, m - 1, 1); y = d.getFullYear(); m = d.getMonth(); partial = false; label = 'last month (' + d.toLocaleDateString('en-US', { month: 'long' }) + ')'; }
      else if (has(/\b(this week|last 7 days)\b/)) {
        const l = Q.paid().filter(i => P(i.paidAt) >= Q.daysAgo(6));
        return `<p>In the last 7 days you've been paid</p><span class="big">${money(Q.sum(l))}</span><p>from ${pl(l.length, 'invoice')}.</p>` + src('Paid invoices, last 7 days');
      }
      const l = Q.paidIn(y, m);
      if (!l.length) return `<p>I don't have any paid invoices ${esc(label)}. The demo data covers the last 12 months.</p>`;
      const pd = new Date(y, m - 1, 1), pl2 = Q.paidIn(pd.getFullYear(), pd.getMonth()), pt = Q.sum(pl2), tot = Q.sum(l);
      const big = l.reduce((a, b) => b.amount > a.amount ? b : a);
      const diff = pt ? Math.round((tot - pt) / pt * 100) : null;
      return `<p>You made ${esc(label)}${partial ? ' so far' : ''}:</p><span class="big">${money(tot)}</span><p>from ${pl(l.length, 'paid invoice')}.${diff !== null && !partial ? ` That's ${Math.abs(diff)}% ${diff >= 0 ? 'more' : 'less'} than ${pd.toLocaleDateString('en-US', { month: 'long' })} (${money(pt)}).` : ''} Biggest payment: ${link('#/revenue/' + big.id, big.customer)}, ${money(big.amount)} for ${esc(big.type.toLowerCase())}.</p>` + src('Paid invoices by the date they were paid');
    }

    /* who to call back first */
    if (has(/\b(call back|callback|call first|call next|who should i call|follow up|follow-up|followup|get back to|priorit)/)) {
      if (!canLeads) return deny('the leads list');
      const top = Q.callbacks().slice(0, 3);
      if (!top.length) return '<p>Nobody is waiting on a call right now.</p>';
      return `<p>Call these first, in this order:</p><ul>${top.map((c, i) => `<li><span><b>${i + 1}. ${link('#/leads/' + c.lead.id, c.lead.name)}</b>, ${esc(c.lead.phone)}. ${esc(c.lead.jobType)}${canMoney ? ', ~' + money(c.lead.value) : ''}. ${esc(c.reasons.join('; ') || 'waiting ' + Math.round(c.hrs) + ' hours')}.</span></li>`).join('')}</ul>` + src('Ranked by hot leads, job size, how long they have waited and open quotes');
    }

    /* where leads come from */
    if (has(/\b(where|source|sources|come from|coming from|channel|marketing|best way)\b/) && has(/\b(lead|leads|customers|business|work|jobs)\b/)) {
      if (!canLeads) return deny('the leads list');
      const s = Q.sources(30), tot = s.reduce((a, b) => a + b.value, 0);
      return `<p>In the last 30 days, ${pl(tot, 'lead')} came from:</p><ul>${s.map(r => `<li>${esc(r.key === 'ai_call' ? 'AI receptionist calls' : r.label)}: <b>${r.value}</b> (${Math.round(r.value / tot * 100)}%)</li>`).join('')}</ul><p>The AI receptionist is your biggest source. Those are calls that used to go to voicemail.</p>` + src('All leads created in the last 30 days');
    }

    /* lead counts */
    if (has(/\bleads?\b/) || has(/\bnew (customers|people|inquiries)\b/)) {
      if (!canLeads) return deny('the leads list');
      let from = Q.daysAgo(6), lbl = 'in the last 7 days';
      if (has(/\btoday\b/)) { from = NL.midnight(); lbl = 'today'; }
      else if (has(/\b(month|30 days)\b/)) { from = Q.daysAgo(29); lbl = 'in the last 30 days'; }
      else if (has(/\b(overnight|last night|since yesterday)\b/)) { from = NL.addDays(NL.midnight(), -1); from.setHours(17, 0); lbl = 'since 5 PM yesterday'; }
      const l = S.leads.filter(x => P(x.created) >= from).sort((a, b) => a.created < b.created ? 1 : -1);
      const by = {}; l.forEach(x => { const k = x.bookedVia ? 'Website bookings' : x.source === 'ai_call' ? 'AI receptionist calls' : NL.SOURCES[x.source]; by[k] = (by[k] || 0) + 1; });
      const hot = l.filter(x => x.hot && ['new', 'contacted', 'quote'].includes(x.stage));
      const prev = lbl === 'in the last 7 days' ? Q.leadsPrevWeek().length : null;
      return `<p>You got</p><span class="big">${pl(l.length, 'new lead')}</span><p>${esc(lbl)}${prev !== null ? ` (${prev} the week before)` : ''}${canMoney && l.length ? `, worth about ${money(l.reduce((a, b) => a + b.value, 0))} in estimates` : ''}.</p>
        ${l.length ? `<ul>${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li>${esc(k)}: <b>${v}</b></li>`).join('')}</ul>` : ''}
        ${hot.length ? `<p>Hot ones: ${hot.map(x => link('#/leads/' + x.id, x.name)).join(', ')}.</p>` : ''}` + src('Counted from the leads list');
    }

    /* schedule */
    const dayIdx = DAYS.findIndex(d => q.includes(' ' + d + ' '));
    if (has(/\b(tomorrow|today|tonight|schedule|calendar|what's on|whats on|what is on|jobs?|appointments?|booked|busy|week)\b/) || dayIdx >= 0) {
      const mine = owner ? S.jobs : S.jobs.filter(j => j.crew.includes(me));
      const who = owner ? '' : 'You have ';
      if (has(/\b(this week|next 7 days|week)\b/) && dayIdx < 0 && !has(/\b(tomorrow|today)\b/)) {
        const t = NL.midnight(), mon = NL.addDays(t, -((t.getDay() + 6) % 7)), sun = NL.addDays(mon, 7);
        const l = mine.filter(j => { const d = P(j.date + 'T00:00'); return d >= mon && d < sun; }).sort((a, b) => (a.date + a.start) < (b.date + b.start) ? -1 : 1);
        if (!l.length) return '<p>Nothing on the calendar this week.</p>';
        return `<p>${owner ? 'This week' : 'Your jobs this week'}: <b>${pl(l.length, 'appointment')}</b>${owner ? `, ${l.filter(j => ['ai', 'website', 'chat'].includes(j.bookedBy)).length} booked automatically` : ''}.</p><ul>${l.map(j => `<li>${dayName(P(j.date + 'T00:00'))[0].toUpperCase() + dayName(P(j.date + 'T00:00')).slice(1)} ${hm(j.start)}: ${link('#/jobs/' + j.id, j.title)} for ${esc(j.customer)}${owner ? ' (' + j.crew.map(c => Q.person(c).name.split(' ')[0]).join(' & ') + ')' : ''}${j.status === 'done' ? ', done' : ''}</li>`).join('')}</ul>` + src('From the jobs calendar');
      }
      let d = NL.addDays(NL.midnight(), 1);
      if (has(/\b(today|tonight)\b/)) d = NL.midnight();
      else if (dayIdx >= 0) { let k = (dayIdx - NL.midnight().getDay() + 7) % 7; if (k === 0 && !has(/\btoday\b/)) k = 7; d = NL.addDays(NL.midnight(), k); }
      const key = NL.dkey(d), l = mine.filter(j => j.date === key).sort((a, b) => a.start < b.start ? -1 : 1);
      const label = dayName(d);
      if (!l.length) return `<p>${owner ? 'Nothing' : 'You have nothing'} on the calendar ${esc(label)}.</p>`;
      const first = l[0];
      return `<p>${who}${owner ? `${label[0].toUpperCase() + label.slice(1)} you have` : ''} <b>${pl(l.length, 'job')}</b>${owner ? '' : ' ' + esc(label)}:</p><ul>${l.map(j => `<li>${hm(j.start)} to ${hm(j.end)}: ${link('#/jobs/' + j.id, j.title)} for ${esc(j.customer)}, ${esc(j.address.split(',').slice(0, 2).join(','))}${owner ? ' · ' + j.crew.map(c => Q.person(c).name.split(' ')[0]).join(' & ') : ''}${j.bookedBy === 'ai' ? ' · booked by the AI' : j.bookedBy === 'website' ? ' · booked on the website' : ''}</li>`).join('')}</ul><p>First one starts at ${hm(first.start)}. Customers get a reminder text automatically the day before.</p>` + src('From the jobs calendar');
    }

    /* missed calls */
    if (has(/\bmissed\b/)) {
      if (!canCalls) return deny('calls');
      const l = Q.callsWeek().filter(c => c.outcome === 'missed');
      const replied = l.filter(c => (c.textBack || []).some(t => t.dir === 'in'));
      return `<p>This week <b>${pl(l.length, 'call')}</b> rang out, and every one got a text back within a minute.</p><ul>${l.map(c => `<li>${link('#/calls/' + c.id, c.caller)} · ${dayName(P(c.at))} ${P(c.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} · ${(c.textBack || []).some(t => t.dir === 'in') ? 'replied' : 'no reply yet'}</li>`).join('')}</ul><p>${replied.length} replied${l.some(c => c.jobId) ? ' and at least one booked a job by text' : ''}.</p>` + src('Missed calls, last 7 days');
    }

    /* calls */
    if (has(/\bcalls?\b|\bphone\b|\breceptionist\b/)) {
      if (!canCalls) return deny('calls');
      const l = Q.callsWeek(), c = k => l.filter(x => x.outcome === k).length;
      return `<p>The AI receptionist handled</p><span class="big">${pl(l.length, 'call')}</span><p>in the last 7 days:</p><ul><li>Booked a job: <b>${c('booked')}</b></li><li>Answered a question: <b>${c('answered')}</b></li><li>Took a message: <b>${c('message')}</b></li><li>Missed, texted back: <b>${c('missed')}</b></li></ul>` + src('Call log, last 7 days');
    }

    /* average job */
    if (has(/\b(average|avg|typical)\b/)) {
      if (!canMoney) return deny('job values');
      const a = Q.avgJob();
      return `<p>Your average job over the last 6 months is</p><span class="big">${money(a.avg)}</span><p>across ${pl(a.n, 'paid job')} (deposits left out).</p>` + src('Paid invoices, last 6 months');
    }

    /* quotes */
    if (has(/\bquotes?\b|\bestimates?\b|\bbids?\b/)) {
      if (!canLeads) return deny('quotes');
      const l = S.leads.filter(x => x.stage === 'quote').sort((a, b) => b.value - a.value);
      if (!l.length) return '<p>No quotes are waiting right now.</p>';
      return `<p><b>${pl(l.length, 'quote')}</b> waiting on an answer${canMoney ? `, worth ${money(l.reduce((a, b) => a + b.value, 0))}` : ''}:</p><ul>${l.map(x => `<li>${link('#/leads/' + x.id, x.name)}${canMoney ? ', ' + money(x.value) : ''} · sent ${x.quoteAt ? dayName(P(x.quoteAt)) : 'recently'}</li>`).join('')}</ul><p>Follow-up texts go out on their own after 3 days.</p>` + src('Leads in the Quote sent column');
    }

    /* job types */
    if (has(/\b(job types?|services?|most money|best (job|service)|top (job|service))/)) {
      if (!canMoney) return deny('revenue');
      const t = Q.jobTypes();
      return `<p>Last 6 months, by money in:</p><ul>${t.map(r => `<li>${esc(r.label)}: <b>${money(r.value)}</b> (${pl(r.n, 'invoice')})</li>`).join('')}</ul>` + src('Paid invoices, last 6 months');
    }

    /* win rate */
    if (has(/\b(win rate|close rate|closing|conversion|how many (did we )?win|won)\b/)) {
      if (!canLeads) return deny('the leads list');
      const w = S.leads.filter(x => x.stage === 'won').length, l = S.leads.filter(x => x.stage === 'lost').length;
      return `<p>Of the leads that are decided, you won <b>${w}</b> and lost <b>${l}</b>.</p><span class="big">${Math.round(w / Math.max(1, w + l) * 100)}%</span><p>win rate.</p>` + src('Won and Lost columns');
    }

    return `<p>I can answer questions about your business from your own numbers. Try:</p><ul>
      ${canLeads ? '<li>"How many leads this week?"</li><li>"Who should I call back first?"</li>' : ''}
      ${canMoney ? '<li>"How much did we make last month?"</li><li>"Who still owes us money?"</li>' : ''}
      <li>"What's on tomorrow?"</li>${canLeads ? '<li>A customer\'s name, like "Karen Voss"</li>' : ''}</ul>`;
  }
  window.NLAI = { answer };
})();
