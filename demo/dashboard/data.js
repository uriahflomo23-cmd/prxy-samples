/* PRXY Command Center demo: made-up data for "Northline Roofing" (fictional), or a trade pack (packs/*.js).
   Every person, phone number (555-01xx) and address here is invented.
   Dates are built relative to today so the demo always looks current. */
(function () {
  const NL = (window.NL = window.NL || {});
  // ?biz=<name>&trade=plumbing|hvac|electrical|flooring&site=<sample-folder>&city=<town>: the same demo, branded for one prospect.
  const qs = new URLSearchParams(location.search);
  const PK = NL.PACK || null;
  const slug = (qs.get('site') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  NL.BIZ = (qs.get('biz') || '').replace(/[<>"]/g, '').trim().slice(0, 60) || 'Northline Roofing';
  NL.SHORT = NL.BIZ === 'Northline Roofing' ? 'Northline' : NL.BIZ;
  NL.CITY = (qs.get('city') || '').replace(/[<>"]/g, '').trim().slice(0, 40) || 'Anoka';
  NL.SITE = slug ? '../../' + slug + '/#quote' : '../../work/northline-roofing/#quote';
  NL.QS = location.search;
  NL.KEY = slug ? 'prxy-cc-' + slug + '-v1' : 'prxy-cc-northline-v1';
  NL.INBOX = slug ? 'prxy-cc-' + slug + '-inbox' : 'prxy-cc-northline-inbox'; // the public demo site writes bookings here
  const B = t => String(t).replace(/\{BIZ\}/g, NL.SHORT);

  const pad = n => String(n).padStart(2, '0');
  const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  NL.pad = pad; NL.dkey = dkey; NL.midnight = midnight; NL.addDays = addDays;
  NL.parse = s => { const [a, b] = s.split('T'); const [y, m, d] = a.split('-').map(Number); const [h, mi] = (b || '00:00').split(':').map(Number); return new Date(y, m - 1, d, h, mi); };
  // Demo clock: early in the morning we pretend it's 8:15 AM so the overnight activity has happened.
  NL.now = () => { const n = new Date(), m = midnight(); m.setHours(8, 15); return n < m ? m : n; };
  NL.stamp = d => dkey(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());

  // Move every stored date forward by n days (keeps an old saved demo looking current).
  NL.shift = function shift(obj, n) {
    const re = /^(\d{4})-(\d{2})-(\d{2})(T\d{2}:\d{2})?$/;
    const walk = v => {
      if (typeof v === 'string' && re.test(v)) { const m = v.match(re); return dkey(addDays(new Date(+m[1], m[2] - 1, +m[3]), n)) + (m[4] || ''); }
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === 'object') { for (const k in v) if (k !== 'anchor') v[k] = walk(v[k]); return v; }
      return v;
    };
    return walk(obj);
  };

  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  NL.TEAM = [
    { id: 'erik', name: 'Erik Halvorsen', role: 'Owner', initials: 'EH' },
    { id: 'tony', name: 'Tony Ruiz', role: 'Crew lead', initials: 'TR' },
    { id: 'jake', name: 'Jake Sorensen', role: 'Installer', initials: 'JS' },
    { id: 'maria', name: 'Maria Lopez', role: 'Office and estimates', initials: 'ML' },
    { id: 'ai', name: NL.SHORT + ' AI', role: 'Automatic updates', initials: 'AI' }
  ];
  if (PK && PK.team) NL.TEAM.forEach(m => { const o = PK.team[m.id]; if (o) [m.name, m.role, m.initials] = o; });
  NL.SOURCES = {
    ai_call: 'AI receptionist call',
    form: 'Website form',
    chat: 'Website chat',
    google: 'Google',
    referral: 'Referral'
  };
  NL.STAGES = [['new', 'New'], ['contacted', 'Contacted'], ['quote', 'Quote sent'], ['won', 'Won'], ['lost', 'Lost']];

  NL.seed = function seed() {
    const T = midnight();
    const R = mulberry32(4127);
    // business day offset: never land on a Sunday
    const bo = off => { const d = addDays(T, off); return d.getDay() === 0 ? off + 1 : off; };
    const ts = (off, hm) => dkey(addDays(T, off)) + 'T' + hm;
    const dayWord = off => off === 0 ? 'today' : off === 1 ? 'tomorrow' : addDays(T, off).toLocaleDateString('en-US', { weekday: 'long' });
    const fill = s => s.replace(/\{day:(-?\d+)\}/g, (_, n) => dayWord(bo(+n)));

    /* ---------- leads ---------- */
    // id, name, phone, street, town, source, job type, value, stage, created offset, time, hot, note
    const L = [
      ['L1', 'Karen Voss', '0148', '1428 Juniper Ridge Rd', 'Anoka', 'ai_call', 'Leak repair', 850, 'new', 0, '06:52', 1, 'Water coming through the kitchen ceiling after the snow melted. Bucket under it for now.'],
      ['L2', 'Brian Okafor', '0117', '3310 Ferncliff Ave', 'Coon Rapids', 'ai_call', 'Storm & hail repair', 4800, 'new', 0, '07:40', 1, 'Hail damage on the north side. Insurance adjuster coming {day:3} at 10:30. Wants a roofer there too.'],
      ['L3', 'Dana Whitfield', '0168', '812 Pheasant Run Ct', 'Ramsey', 'chat', 'Roof replacement', 16500, 'new', -1, '21:14', 1, '22-year-old roof, shingles curling. Wants a price before winter. Chatted on the website at 9 PM.'],
      ['L4', 'Luis Hernandez', '0129', '2207 Tamarack Ln', 'Andover', 'form', 'Gutters', 2400, 'new', -1, '18:05', 0, 'Seamless gutters and guards on a two-story house.'],
      ['L5', 'Megan Pruitt', '0183', '455 Old Mill Dr', 'Champlin', 'ai_call', 'Ice dam removal', 650, 'new', 0, '05:48', 1, 'Ice dam over the garage, water dripping inside.'],
      ['L6', 'Tom Gustafson', '0151', '9021 Bluestem Ct', 'Elk River', 'google', 'Roof replacement', 12800, 'new', -2, '10:30', 0, 'Found us on Google. Inspection done; roof is near the end of its life.'],
      ['L7', 'Rachel Lindqvist', '0136', '1750 Heron Pond Way', 'Andover', 'referral', 'Roof replacement', 19200, 'contacted', -4, '11:20', 0, 'Referred by the Bergstroms (roof in September). Wants charcoal architectural shingles.'],
      ['L8', 'Steve Mattson', '0174', '618 Larkspur Ln', 'Anoka', 'ai_call', 'Leak repair', 1100, 'contacted', -3, '09:12', 0, 'Leak around the chimney flashing. Prefers calls after 4 PM.'],
      ['L9', 'Priya Nair', '0122', '2934 Ridgecrest Dr', 'Ramsey', 'form', 'Siding', 11800, 'contacted', -5, '14:02', 0, 'Faded vinyl siding, wants a color change. Getting 3 bids.'],
      ['L10', 'Greg Hollister', '0190', '77 Silver Birch Ct', 'Coon Rapids', 'google', 'Storm & hail repair', 3600, 'contacted', -6, '16:45', 0, 'Missing shingles after the wind storm. Left a voicemail once.'],
      ['L11', 'Ashley Brandt', '0107', '1309 Prairie View Ln', 'Champlin', 'chat', 'Gutters', 1900, 'contacted', -2, '20:31', 0, 'Gutters pulling away from the fascia over the front door.'],
      ['L12', 'Mark Ellison', '0145', '4402 Kestrel Ave', 'Andover', 'ai_call', 'Roof replacement', 21400, 'quote', -9, '08:44', 1, 'Big two-story, steep pitch. Comparing us with one other roofer.'],
      ['L13', 'Jenna Kowalski', '0161', '205 Cobblestone Ct', 'Anoka', 'referral', 'Roof replacement', 14900, 'quote', -12, '13:30', 0, 'Wants the job done before the holidays if possible.'],
      ['L14', 'Omar Haddad', '0119', '3815 Aspen Hollow Dr', 'Coon Rapids', 'form', 'Siding', 9800, 'quote', -7, '10:10', 0, 'Fiber cement on the front, vinyl on the sides.'],
      ['L15', 'Linda Carver', '0177', '990 Meadowlark Ln', 'Ramsey', 'google', 'Storm & hail repair', 5200, 'quote', -5, '15:00', 0, 'Asked to add a gutter estimate to the quote.'],
      ['L16', 'Chris Bauer', '0133', '1621 Stonebridge Rd', 'Elk River', 'ai_call', 'Gutters', 3100, 'quote', -6, '11:02', 0, 'Wants guards too. Has a lot of oak trees.'],
      ['L17', 'Heather Sundberg', '0158', '412 Willow Bend Ct', 'Andover', 'ai_call', 'Roof replacement', 17600, 'won', -16, '09:25', 0, 'Two-day tear-off. Deposit paid. Cars off the driveway on install days.'],
      ['L18', 'Paul Dombrowski', '0112', '2780 Northfork Dr', 'Anoka', 'google', 'Leak repair', 950, 'won', -8, '12:15', 0, 'Vent boot leak. Fixed and paid.'],
      ['L19', 'Nicole Ahlstrom', '0196', '66 Granite Ct', 'Champlin', 'form', 'Gutters', 2650, 'won', -11, '17:40', 0, 'Seamless gutters, white. Deposit invoice sent.'],
      ['L20', 'Kevin Reyes', '0140', '1534 Sumac Ln', 'Coon Rapids', 'ai_call', 'Storm & hail repair', 4300, 'won', -14, '07:58', 0, 'Wind repair done. Says the check is in the mail.'],
      ['L21', 'Sarah Engstrom', '0186', '3050 Brookhaven Dr', 'Ramsey', 'referral', 'Siding', 12400, 'won', -20, '10:05', 0, 'Full siding job, paid in full.'],
      ['L22', 'Doug Fenske', '0125', '840 Bayberry Ct', 'Anoka', 'google', 'Roof replacement', 15800, 'lost', -18, '09:40', 0, 'Went with a cheaper bid.'],
      ['L23', 'Amy Choi', '0163', '2211 Fox Hollow Ln', 'Andover', 'chat', 'Roof inspection', 300, 'lost', -10, '19:55', 0, 'Renting. The landlord is handling it.'],
      ['L24', 'Ryan Thielen', '0109', '517 Elmwood Trl', 'Elk River', 'form', 'Gutters', 2200, 'lost', -13, '08:20', 0, 'No reply after three follow-ups.']
    ];
    const quoteOff = { L12: -6, L13: -8, L14: -4, L15: -2, L16: -3, L17: -13, L19: -9, L20: -13, L21: -17, L22: -15, L24: -11 };
    const first = n => n.split(' ')[0];
    const money = n => '$' + n.toLocaleString('en-US');

    const leads = L.map(([id, name, ph, street, town, src, type, value, stage, off, time, hot, note]) => {
      if (PK && PK.leads[id]) [type, value, note] = PK.leads[id];
      const created = ts(off, time);
      const t = [];
      const add = (o, hm, type, text, auto) => t.push({ at: ts(o, hm), type, text: fill(text), auto: !!auto });
      const srcText = {
        ai_call: ['call', 'Called the business line. The AI receptionist answered, took the details and added this lead.'],
        form: ['form', 'Filled out the quote form on the website.'],
        chat: ['chat', 'Asked questions in the website chat. The chat saved their name and phone number.'],
        google: ['google', 'Messaged from your Google Business Profile.'],
        referral: ['referral', 'Referred by a past customer.']
      }[src];
      if (id === 'L5') {
        add(off, '05:48', 'call', 'Missed call at 5:48 AM (before the office opened).', true);
        add(off, '05:49', 'text', 'Text-back sent automatically: "Sorry we missed you. This is ' + NL.BIZ + '. How can we help?"', true);
        add(off, '06:04', 'text', (PK ? 'Megan replied: "' + PK.tl.L5reply + '"' : 'Megan replied: "Ice dam over the garage, water dripping inside. Can someone come out?"'), false);
        add(off, '06:10', 'booking', (PK ? B(PK.tl.L5booked) : 'AI asked Megan by text what time works for her. She picked today 1:00 PM. Ice dam removal booked.'), true);
      } else {
        add(off, time, srcText[0], srcText[1], src !== 'referral');
      }
      add(off, time.replace(/\d\d$/, m => pad(Math.min(59, +m + 1))), 'notify', 'You were texted a summary of this lead.', true);
      if (id === 'L1') add(off, '06:55', 'booking', (PK ? B(PK.tl.L1) : 'AI booked a leak inspection for tomorrow 8:00 AM. Confirmation text sent to Karen.'), true);
      if (id === 'L2') add(off, '07:44', 'booking', (PK ? B(PK.tl.L2) : 'AI booked an inspection {day:3} 10:30 AM, same time as the insurance adjuster.'), true);
      if (id === 'L3') add(off, '21:16', 'booking', (PK ? B(PK.tl.L3) : 'Chat booked an estimate visit for today 3:30 PM.'), true);
      if (stage !== 'new' || id === 'L6') {
        add(off, time.replace(/\d\d$/, m => pad(Math.min(59, +m + 2))), 'text', 'Welcome text sent automatically with a link to past jobs and reviews.', true);
      }
      if (['contacted', 'quote', 'won', 'lost'].includes(stage)) add(Math.min(0, off + 1), '10:15', 'call', NL.TEAM[0].name.split(' ')[0] + ' called. Talked 6 minutes and set up a visit.', false);
      if (quoteOff[id] !== undefined) {
        const q = quoteOff[id];
        add(q, '19:30', 'quote', 'Quote sent: ' + money(value), false);
        add(Math.min(0, q + 1), '08:05', 'view', 'Customer opened the quote.', true);
        if (stage === 'quote' && q <= -3) add(q + 3, '09:00', 'text', 'Follow-up text sent automatically: "Any questions on your quote? Happy to walk through it."', true);
      }
      if (stage === 'won') add(quoteOff[id] + 2, '12:20', 'won', 'Quote accepted and signed online.', true);
      if (stage === 'lost') add(Math.min(0, (quoteOff[id] ?? off) + 4), '16:00', 'lost', 'Marked lost: ' + note, false);
      t.sort((a, b) => a.at < b.at ? -1 : 1);
      return {
        id, name, phone: '(763) 555-' + ph, address: street + ', ' + town + ', MN', town, source: src, jobType: type,
        value, stage, created, hot: !!hot, note: fill(note), timeline: t,
        quoteAt: quoteOff[id] !== undefined ? ts(quoteOff[id], '19:30') : null
      };
    });

    /* ---------- jobs (appointments) ---------- */
    // id, lead, offset, start, end, title, crew, booked by, booked at [off,time]
    const J = [
      ['J1', 'L19', 0, '08:00', '15:30', 'Gutter install', ['jake'], 'owner', null],
      ['J2', 'L3', 0, '15:30', '16:30', 'Roof estimate', ['erik'], 'chat', [-1, '21:16']],
      ['J7', 'L5', 0, '13:00', '14:30', 'Ice dam removal', ['tony'], 'ai', [0, '06:10']],
      ['J3', 'L1', 1, '08:00', '09:00', 'Leak inspection', ['tony'], 'ai', [0, '06:55']],
      ['J4', 'L17', 1, '10:00', '17:00', 'Roof replacement, day 1 of 2', ['tony', 'jake'], 'owner', null],
      ['J5', 'L17', 2, '07:30', '16:00', 'Roof replacement, day 2 of 2', ['tony', 'jake'], 'owner', null],
      ['J6', 'L2', 3, '10:30', '11:30', 'Hail inspection with insurance adjuster', ['erik'], 'ai', [0, '07:44']],
      ['J10', 'L7', 3, '15:00', '16:00', 'Go over shingle colors', ['erik'], 'owner', null],
      ['J9', 'L4', 4, '09:00', '10:00', 'Gutter estimate', ['maria'], 'form', [-1, '18:07']],
      ['J12', 'L8', 5, '09:00', '12:00', 'Chimney flashing repair', ['tony'], 'owner', null],
      ['J8', 'L8', -1, '09:00', '10:00', 'Chimney leak inspection', ['jake'], 'ai', [-3, '09:14']],
      ['J11', 'L6', -2, '10:00', '11:00', 'Roof inspection', ['tony'], 'google', [-2, '10:31']],
      ['J13', 'L16', 6, '13:00', '14:00', 'Gutter guard walk-through', ['maria'], 'ai', [-6, '11:05']]
    ];
    const lead = id => leads.find(l => l.id === id);
    const jobs = J.map(([id, lid, off, s, e, title, crew, by, at]) => {
      const o = bo(off), l = lead(lid);
      if (PK && PK.jobs[id]) title = PK.jobs[id];
      return {
        id, leadId: lid, customer: l.name, phone: l.phone, address: l.address, date: dkey(addDays(T, o)), start: s, end: e,
        title, type: l.jobType, crew, bookedBy: by, bookedAt: at ? ts(at[0], at[1]) : null,
        status: o < 0 ? 'done' : 'scheduled', note: l.note
      };
    });
    jobs.forEach(j => { const l = lead(j.leadId); (l.jobIds = l.jobIds || []).push(j.id); });

    /* ---------- calls from the AI receptionist ---------- */
    const hi = ['ai', 'Thanks for calling ' + NL.BIZ + '. This is the virtual assistant. How can I help?'];
    const C = [
      ['C1', 0, '07:40', 'Brian Okafor', '0117', 252, 'booked', 'L2', 'J6',
        'Hail damage on the north side from last week\'s storm. Insurance adjuster is coming {day:3} at 10:30. Booked a ' + NL.SHORT + ' inspection at the same time so a roofer is there. Wants a call before then.',
        [hi, ['caller', 'Hi, we got hail damage last week. Insurance is sending an adjuster and I\'d like a roofer there too.'], ['ai', 'Sorry about the storm. We can do that. When is the adjuster coming?'], ['caller', '{day:3} at 10:30.'], ['ai', 'I can book an inspection {day:3} at 10:30 at the same time. What\'s your name and address?'], ['caller', 'Brian Okafor, 3310 Ferncliff Avenue in Coon Rapids.'], ['ai', 'Thanks, Brian. You\'re booked for {day:3} at 10:30 AM. You\'ll get a text confirmation, and Erik will call you before then.'], ['caller', 'Perfect, thanks.']]],
      ['C2', 0, '06:52', 'Karen Voss', '0148', 185, 'booked', 'L1', 'J3',
        'Water coming through the kitchen ceiling after the snow melted. Booked a leak inspection for tomorrow 8:00 AM. Bucket under it for now; not an emergency tonight.',
        [hi, ['caller', 'Hi, I have water dripping through my kitchen ceiling. I think it\'s the roof.'], ['ai', 'I\'m sorry. Is it a steady stream, or dripping?'], ['caller', 'Dripping. I put a bucket under it.'], ['ai', 'Okay. We can send someone to take a look. What day and time works best for you?'], ['caller', 'As soon as possible. Tomorrow morning?'], ['ai', 'Tomorrow at 8:00 AM is open. Does that work?'], ['caller', 'Yes, please.'], ['ai', 'Can I get your name, address and best phone number?'], ['caller', 'Karen Voss, 1428 Juniper Ridge Road in Anoka. This number is fine.'], ['ai', 'You\'re booked for tomorrow at 8:00 AM, Karen. If it gets worse tonight, call back and press 1 for emergency tarping.']]],
      ['C3', 0, '05:48', 'Megan Pruitt', '0183', 0, 'missed', 'L5', 'J7', 'Missed call before the office opened. Text-back went out in 1 minute. Megan replied about an ice dam over the garage and booked a time by text.', []],
      ['C4', 0, '07:15', 'Unknown caller', '0104', 108, 'answered', null, null,
        'Asked if ' + NL.SHORT + ' does metal roofs. AI said yes (standing seam and steel shingles) and offered a free estimate. Caller will think about it. Didn\'t leave a name.',
        [hi, ['caller', 'Do you guys do metal roofs?'], ['ai', 'Yes. ' + NL.SHORT + ' installs standing seam metal and steel shingles. Would you like a free estimate?'], ['caller', 'Not yet, just looking around. Thanks.'], ['ai', 'No problem. You can call or text this number any time.']]],
      ['C5', -1, '19:22', 'Janet Moore', '0171', 96, 'answered', null, null,
        'Asked about payment plans after hours. AI said the office can go over options and offered a callback. She said she\'d look at the website first.',
        [hi, ['caller', 'Do you offer any kind of payment plan for a new roof?'], ['ai', 'The office can walk you through payment options. Would you like Erik to call you tomorrow?'], ['caller', 'Maybe. I\'ll look at your website first.'], ['ai', 'Sounds good. The website has a booking page for a free inspection whenever you\'re ready.']]],
      ['C6', -1, '16:05', 'Steve Mattson', '0174', 74, 'message', 'L8', null,
        'Wants to know when the crew can fix the chimney flashing. Prefers a call after 4 PM.',
        [hi, ['caller', 'It\'s Steve Mattson. When can you guys fix my chimney flashing?'], ['ai', 'I\'ll pass that to Erik. Is there a best time to call you?'], ['caller', 'After 4.'], ['ai', 'Got it. Erik will call after 4 PM.']]],
      ['C7', -1, '12:40', 'Heather Sundberg', '0158', 61, 'answered', 'L17', 'J4',
        'Asked what time the crew arrives tomorrow. AI confirmed 10:00 AM and reminded her to move cars off the driveway.',
        [hi, ['caller', 'What time is the crew coming tomorrow?'], ['ai', 'Your roof replacement starts tomorrow at 10:00 AM. Please move cars off the driveway before then.'], ['caller', 'Great, thank you.']]],
      ['C8', -2, '18:47', 'Unknown caller', '0188', 0, 'missed', null, null, 'Missed call after hours. Text-back sent in 1 minute. No reply yet.', []],
      ['C9', -3, '09:12', 'Steve Mattson', '0174', 140, 'booked', 'L8', 'J8',
        'Leak around the chimney after the last rain. Booked an inspection and added him as a new lead.',
        [hi, ['caller', 'I\'ve got a leak by my chimney after that rain.'], ['ai', 'Sorry to hear it. I can book an inspection. What day and time is good for you?'], ['caller', '{day:-1} morning if you can.'], ['ai', '{day:-1} at 9:00 AM is open. Does that work?'], ['caller', 'Yes.'], ['ai', 'Name and address, please?'], ['caller', 'Steve Mattson, 618 Larkspur Lane, Anoka.'], ['ai', 'You\'re all set, Steve. You\'ll get a text confirmation.']]],
      ['C10', -3, '14:30', 'Dave (shingle supplier)', '0130', 52, 'message', null, null,
        'Supplier: the shingle delivery for the Sundberg job moved to tomorrow morning.',
        [hi, ['caller', 'This is Dave at the supply yard. The Sundberg shingle drop moved to the morning before install.'], ['ai', 'Thanks, Dave. I\'ll pass that to Erik and the crew.']]],
      ['C11', -6, '11:02', 'Chris Bauer', '0133', 201, 'booked', 'L16', 'J13',
        'Gutters overflowing, lots of oak trees. Booked a gutter estimate. Interested in guards.',
        [hi, ['caller', 'My gutters keep overflowing. Lots of oak trees.'], ['ai', 'Gutter guards help a lot with oak leaves. Want a free estimate?'], ['caller', 'Sure.'], ['ai', 'What day and time works for you?'], ['caller', '{day:6}, early afternoon.'], ['ai', '{day:6} at 1:00 PM is open. Does that work?'], ['caller', 'Yes.'], ['ai', 'You\'re booked. You\'ll get a confirmation text.']]],
      ['C12', -5, '20:41', 'Unknown caller', '0155', 0, 'missed', null, null, 'Missed call after hours. Text-back sent. They replied: "Just checking prices, I\'ll call tomorrow."', []],
      ['C13', -4, '13:15', 'Pam Rudd', '0166', 88, 'answered', null, null,
        'Asked if ' + NL.SHORT + ' works in Elk River. AI said yes, all of Anoka County and nearby towns, and offered a free inspection.',
        [hi, ['caller', 'Do you work in Elk River?'], ['ai', 'Yes. ' + NL.SHORT + ' covers Anoka County and nearby towns, including Elk River.'], ['caller', 'Okay, good to know.']]],
      ['C14', -2, '15:20', 'Linda Carver', '0177', 102, 'answered', 'L15', null,
        'Asked if her quote includes gutters. AI said it covers the roof repair only and offered to add a gutter estimate. She said yes. Flagged for Erik.',
        [hi, ['caller', 'Does my quote include the gutters?'], ['ai', 'Your quote covers the roof repair. Would you like a gutter estimate added?'], ['caller', 'Yes, please.'], ['ai', 'Done. Erik will update your quote.']]],
      ['C15', -1, '10:05', 'Kevin Reyes', '0140', 66, 'message', 'L20', null,
        'Says he mailed the check for the storm repair invoice on Monday.',
        [hi, ['caller', 'Just letting you know I mailed the check for my roof repair.'], ['ai', 'Thank you, Kevin. I\'ll let the office know to watch for it.']]],
      ['C16', -9, '08:44', 'Mark Ellison', '0145', 233, 'booked', 'L12', null, 'Wants a full replacement quote on a steep two-story. Booked an estimate visit.', [hi, ['caller', 'I need a quote on a new roof.'], ['ai', 'Happy to help. I can book a free estimate visit. What day and time works best for you?'], ['caller', 'Any weekday morning.'], ['ai', 'Got it. You\'re booked, and you\'ll get a text with the time.']]],
      ['C17', -14, '07:58', 'Kevin Reyes', '0140', 171, 'booked', 'L20', null, 'Shingles blown off after the wind storm. Booked a repair visit.', [hi, ['caller', 'The wind took a bunch of shingles off.'], ['ai', 'Let\'s get someone out. What day and time is good for you?'], ['caller', 'Tomorrow if possible.'], ['ai', 'Tomorrow at 9:00 AM is open. Does that work?'], ['caller', 'Yes.']]],
      ['C18', -16, '09:25', 'Heather Sundberg', '0158', 198, 'booked', 'L17', null, 'Old roof, wants a replacement quote. Booked an estimate.', [hi, ['caller', 'I think it\'s time for a new roof.'], ['ai', 'I can book a free estimate visit. What day and time works for you?'], ['caller', 'Later this week, in the morning.'], ['ai', 'Thursday at 9:30 AM is open. Does that work?'], ['caller', 'Perfect.']]]
    ];
    if (PK) C.forEach(c => { const p = PK.calls[c[0]]; if (!p) return; if (p.caller) c[3] = p.caller; c[9] = B(p.summary); c[10] = p.transcript.length ? [hi, ...p.transcript.map(([w, t]) => [w, B(t)])] : []; });
    const c3 = PK ? [PK.tl.L5reply, 'Sorry about that! What day and time works best for you? We have openings today and tomorrow.'] : ['Ice dam over the garage, water dripping inside. Can someone come out?', 'Sorry about that! What day and time works best for you? We have openings today and tomorrow.'];
    const calls = C.map(([id, off, time, caller, ph, dur, outcome, leadId, jobId, summary, tr]) => ({
      id, at: ts(off, time), caller, phone: '(763) 555-' + ph, duration: dur, outcome, leadId, jobId,
      summary: fill(summary), transcript: tr.map(([who, text]) => ({ who, text: fill(text) })),
      textBack: outcome === 'missed' ? (id === 'C3'
        ? [['out', 'Sorry we missed you. This is ' + NL.BIZ + '. How can we help? Reply here or call back any time.', '05:49'], ['in', c3[0], '06:04'], ['out', c3[1], '06:05'], ['in', 'Today at 1 please', '06:09'], ['out', 'You\'re booked for today at 1:00 PM. See you then!', '06:10']]
        : id === 'C12' ? [['out', 'Sorry we missed you. This is ' + NL.BIZ + '. How can we help? Reply here or call back any time.', '20:42'], ['in', 'Just checking prices, I\'ll call tomorrow', '20:50']]
          : [['out', 'Sorry we missed you. This is ' + NL.BIZ + '. How can we help? Reply here or call back any time.', '18:48']]).map(([d, text, hm]) => ({ dir: d, text, at: ts(off, hm) })) : null
    }));

    /* ---------- invoices ---------- */
    const TYPES = PK ? PK.types : [
      ['Roof replacement', 9800, 24500], ['Storm & hail repair', 1400, 6800], ['Leak repair', 350, 1450],
      ['Gutters', 1500, 4200], ['Siding', 6500, 17500], ['Ice dam removal', 400, 950]
    ];
    const W = m => { // weights by calendar month (winter: ice dams, fewer roofs)
      const winter = [11, 0, 1, 2].includes(m);
      return PK ? (winter ? PK.winter : PK.summer) : winter ? [1.2, 2, 4, 1, .6, 3] : [3, 3, 3.5, 2, 1.2, 0];
    };
    const BASE = PK ? PK.base : [22000, 18000, 30000, 58000, 82000, 96000, 104000, 98000, 112000, 118000, 86000, 41000];
    const F = ['Ann', 'Bill', 'Carol', 'Dennis', 'Erin', 'Frank', 'Gail', 'Hank', 'Ingrid', 'Jon', 'Kristin', 'Lars', 'Molly', 'Nate', 'Olivia', 'Pete', 'Rita', 'Sam', 'Tara', 'Vince', 'Wendy', 'Joel', 'Beth', 'Curt', 'Dawn', 'Eli', 'Faye', 'Glen', 'Holly', 'Ivan'];
    const S = ['Aasen', 'Berg', 'Carlson', 'Dahl', 'Ekholm', 'Fischer', 'Gronseth', 'Haugen', 'Iverson', 'Jorgenson', 'Kvale', 'Lund', 'Moe', 'Nygaard', 'Olstad', 'Pederson', 'Quist', 'Rasmussen', 'Skoglund', 'Tvedt', 'Ulland', 'Vang', 'Wahl', 'Zimmer', 'Novak', 'Klein', 'Brandvold', 'Hagen', 'Stroh', 'Lindahl'];
    const pick = a => a[Math.floor(R() * a.length)];
    const inv = [];
    for (let m = -11; m <= 0; m++) {
      const ms = new Date(T.getFullYear(), T.getMonth() + m, 1);
      const dim = new Date(ms.getFullYear(), ms.getMonth() + 1, 0).getDate();
      const lastDay = m === 0 ? T.getDate() : dim;
      let target = BASE[ms.getMonth()] * (0.9 + R() * 0.2) * (m === 0 ? T.getDate() / dim : 1);
      // hand-made invoices below already cover the last ~3 weeks; trim generated volume there
      if (m >= -1) target *= 0.8;
      let sum = 0, n = 0;
      const w = W(ms.getMonth()), wt = w.reduce((a, b) => a + b, 0);
      while (sum < target || (m === 0 && n < 2)) {
        let r = R() * wt, k = 0; while ((r -= w[k]) > 0) k++;
        if (m === 0 && n === 0) k = 0; // a roof replacement paid this month keeps month-start numbers realistic
        const [type, lo, hiV] = TYPES[k];
        const amount = Math.round((lo + R() * (hiV - lo)) / 50) * 50;
        const day = m === 0 && n < 2 ? Math.max(1, lastDay - n) : 1 + Math.floor(R() * lastDay);
        const forced = m === 0 && n < 2 && day === T.getDate();
        const paid = new Date(ms.getFullYear(), ms.getMonth(), day, forced ? 7 : 9 + Math.floor(R() * 8), forced ? 10 + n * 25 : Math.floor(R() * 4) * 15);
        if (paid > NL.now() && !forced) continue;
        const issued = addDays(paid, -(2 + Math.floor(R() * 10)));
        inv.push({ customer: pick(F) + ' ' + pick(S), type, amount, issued: dkey(issued), due: dkey(addDays(issued, 14)), paidAt: NL.stamp(paid), method: R() < .55 ? 'Card' : R() < .6 ? 'Check' : 'Bank transfer', leadId: null });
        sum += amount; n++;
      }
    }
    const hand = [
      ['L18', 'Paul Dombrowski', 'Leak repair', 950, -4, -2, 'Card'],
      ['L21', 'Sarah Engstrom', 'Siding', 12400, -9, -6, 'Bank transfer'],
      ['L17', 'Heather Sundberg', 'Roof replacement', 8800, -12, -10, 'Card', 'deposit'],
      ['L20', 'Kevin Reyes', 'Storm & hail repair', 4300, -12, null],
      ['L19', 'Nicole Ahlstrom', 'Gutters', 1325, -3, null, null, 'deposit'],
      [null, 'Gary Lindahl', 'Storm & hail repair', 3450, -24, null]
    ];
    if (PK) hand.forEach(h => { const l = h[0] && lead(h[0]); if (l) { h[2] = l.jobType; h[3] = h[7] === 'deposit' ? Math.round(l.value / 2 / 25) * 25 : l.value; } else { h[2] = PK.gary[0]; h[3] = PK.gary[1]; } });
    hand.forEach(([lid, customer, type, amount, iss, paid, method, kind]) => inv.push({
      customer, type, amount, issued: dkey(addDays(T, iss)), due: dkey(addDays(T, iss + 10)),
      paidAt: paid === null ? null : ts(paid, '11:20'), method: method || null, leadId: lid, kind: kind || 'job'
    }));
    inv.sort((a, b) => a.issued < b.issued ? -1 : 1);
    const invoices = inv.map((x, i) => Object.assign({ id: 'INV-' + (1001 + i), kind: 'job' }, x));
    invoices.forEach(i => { if (i.leadId) { const l = lead(i.leadId); (l.invoiceIds = l.invoiceIds || []).push(i.id); } });
    // Payment events on lead timelines
    invoices.filter(i => i.leadId && i.paidAt).forEach(i => lead(i.leadId).timeline.push({ at: i.paidAt, type: 'payment', text: (i.kind === 'deposit' ? 'Deposit paid: ' : 'Paid in full: ') + money(i.amount) + ' (' + i.method.toLowerCase() + ', ' + i.id + ')', auto: true }));
    invoices.filter(i => i.leadId && !i.paidAt).forEach(i => lead(i.leadId).timeline.push({ at: i.issued + 'T16:00', type: 'invoice', text: 'Invoice ' + i.id + ' sent: ' + money(i.amount) + '. Payment link included.', auto: true }));
    leads.forEach(l => l.timeline.sort((a, b) => a.at < b.at ? -1 : 1));

    /* ---------- team chat ---------- */
    const M = [
      ['crew', 'erik', -1, '06:45', 'Shingles for the Sundberg roof land tomorrow morning. Tony, can you check the drop spot?', 'J4'],
      ['crew', 'tony', -1, '06:52', 'Will do. Driveway is tight, we\'ll need the street side.', null],
      ['crew', 'jake', -1, '10:20', 'Done at Mattson. Flashing is shot, photos are in the job. Needs a real fix, not caulk.', 'J8'],
      ['crew', 'erik', -1, '10:31', 'Thanks. Quoted it. Put it on the board for next week.', 'J12'],
      ['crew', 'ai', 0, '06:56', 'New job booked by the AI receptionist. Customer got a confirmation text.', 'J3'],
      ['crew', 'erik', 0, '07:03', 'Tony, Karen Voss tomorrow at 8 is yours before Sundberg. Quick one.', 'J3'],
      ['crew', 'tony', 0, '07:05', 'Got it. I\'ll bring the moisture meter.', null],
      ['crew', 'ai', 0, '07:44', 'New job booked by the AI receptionist. The insurance adjuster will be there too.', 'J6'],
      ['office', 'maria', -1, '09:20', 'Kevin Reyes says the check is in the mail for the storm repair. I\'ll watch for it.', null],
      ['office', 'erik', -1, '09:31', 'Thanks. If it\'s not here by {day:2}, resend the payment link.', null],
      ['office', 'ai', 0, '06:12', 'Missed call from Megan Pruitt at 5:48 AM was texted back. She booked a time by text.', 'J7'],
      ['office', 'maria', 0, '07:20', 'Dana Whitfield from the website chat booked an estimate today at 3:30. Erik, that one\'s yours.', 'J2']
    ];
    const messages = M.map(([ch, who, off, hm, text, job], i) => ({ id: 'M' + (i + 1), channel: ch, from: who, at: ts(off, hm), text: fill(PK && PK.chat[i] ? B(PK.chat[i].replace(/^\w+: /, '')) : text), job }));

    return {
      v: 1, anchor: dkey(T), session: null,
      leads, jobs, calls, invoices, messages, ai: [], imported: [], done: {},
      perms: { calls: false, leads: false, revenue: false, ai: true, phones: true },
      seq: { lead: 100, job: 100, call: 100, msg: 100, inv: 1001 + invoices.length }
    };
  };
})();
