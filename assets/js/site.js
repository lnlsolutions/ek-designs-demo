/* EK Designs — site behaviours: nav, lead store, quote funnel, booking */
(function () {
  'use strict';
  const KEY = 'ek_leads_v1', BKEY = 'ek_bookings_v1';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const write = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const readB = () => { try { return JSON.parse(localStorage.getItem(BKEY)) || []; } catch (e) { return []; } };

  const seed = [
    { id: 'L-1041', name: 'Melissa Tran', phone: '(480) 555-0142', email: 'melissa@example.com', zip: '85234', city: 'Gilbert',
      project: 'Kitchen', material: 'Quartz', sqft: 62, edge: 'Waterfall', timeline: 'Within 30 days', source: 'AI assistant',
      note: 'Island 9ft plus perimeter, wants white with soft veining', status: 'Quote sent', createdAt: '2026-11-10' },
    { id: 'L-1040', name: 'Dave Romero', phone: '(623) 555-0188', email: 'dromero@example.com', zip: '85323', city: 'Avondale',
      project: 'Outdoor kitchen', material: 'Granite', sqft: 38, edge: 'Eased', timeline: '1 to 3 months', source: 'Google Ads',
      note: 'BBQ island, Arizona heat, wants dark speckle', status: 'Measure booked', createdAt: '2026-11-09' },
    { id: 'L-1039', name: 'Sandra Kim', phone: '(602) 555-0119', email: 'skim@example.com', zip: '85253', city: 'Paradise Valley',
      project: 'Fireplace', material: 'Marble', sqft: 26, edge: 'Mitered', timeline: 'Within 30 days', source: 'Organic search',
      note: 'Bookmatched wall, 12ft ceiling', status: 'New', createdAt: '2026-11-08' }
  ];
  function ensure() { const cur = read(); if (!cur.length) { write(seed); return seed; } return cur; }
  function addLead(o) {
    const all = ensure();
    const lead = Object.assign({ id: 'L-' + (1042 + all.length), createdAt: new Date().toISOString().slice(0, 10),
      status: 'New', source: 'Website' }, o);
    all.unshift(lead); write(all);
    return lead;
  }
  const MKEY = 'ek_msgs_v1';
  const readM = () => { try { return JSON.parse(localStorage.getItem(MKEY)) || []; } catch (e) { return []; } };
  function autoText(lead, body) {
    try {
      const all = readM();
      all.unshift({ id: 'M-' + Date.now() + Math.floor(Math.random() * 90), with: lead.name, channel: 'SMS',
        unread: 0, leadId: lead.id, at: new Date().toISOString(), msgs: [{ from: 'me', text: body, at: 'just now' }] });
      localStorage.setItem(MKEY, JSON.stringify(all.slice(0, 60)));
    } catch (e) {}
  }
  function addMsg(leadId, body) {
    try {
      const all = readM(); const th = all.find(m => m.leadId === leadId);
      if (th) { th.msgs.push({ from: 'me', text: body, at: 'just now' }); }
      else { all.unshift({ id: 'M-' + Date.now(), with: 'Lead ' + leadId, channel: 'SMS', unread: 0, leadId, at: new Date().toISOString(), msgs: [{ from: 'me', text: body, at: 'just now' }] }); }
      localStorage.setItem(MKEY, JSON.stringify(all.slice(0, 60)));
    } catch (e) {}
  }
  window.EK = { read: ensure, add: addLead, readBookings: readB, readMsgs: readM, text: autoText, msg: addMsg };

  /* nav */
  const burger = document.getElementById('burger'), links = document.getElementById('navlinks');
  if (burger && links) burger.addEventListener('click', () => links.classList.toggle('open'));

  /* ---------- quote funnel ---------- */
  const RATE = { Quartz: 78, Granite: 62, Marble: 92, Quartzite: 105, Porcelain: 88 };
  const EXTRA = { tearout: ['Tear out and haul away', 450], sink: ['Sink cutout', 175], splash: ['Full-height backsplash', 24 * 30] };
  const step1 = document.querySelector('.fstep[data-step="1"]');
  if (step1) {
    const q = { project: '', stone: 'Quartz', extras: [] };
    const set = n => {
      document.querySelectorAll('.fstep').forEach(s => { s.hidden = Number(s.dataset.step) !== n; });
      const p = document.getElementById('fprog'); if (p) p.style.width = (n * 25) + '%';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const pick = (box, multi) => {
      const el = document.getElementById(box); if (!el) return;
      el.querySelectorAll('.opt').forEach(o => o.addEventListener('click', () => {
        if (multi) { o.classList.toggle('on'); }
        else { el.querySelectorAll('.opt').forEach(x => x.classList.remove('on')); o.classList.add('on'); }
        if (box === 'q_project') q.project = o.dataset.v;
        if (box === 'q_stone') q.stone = o.dataset.v;
        if (box === 'q_extras') q.extras = [...el.querySelectorAll('.opt.on')].map(x => x.dataset.v);
      }));
    };
    pick('q_project', false); pick('q_stone', false); pick('q_extras', true);
    document.querySelector('#q_project .opt').classList.add('on'); q.project = 'Kitchen';
    document.querySelector('#q_stone .opt').classList.add('on');

    window.qNext = n => {
      if (n === 2) {
        const name = document.getElementById('q_name').value.trim();
        const phone = document.getElementById('q_phone').value.trim();
        if (!name || name.length < 2) { alert('What name should we put on the quote?'); return; }
        if (phone.replace(/\D/g, '').length < 10) { alert('A 10 digit mobile number, so we can text the quote.'); return; }
        const lead = addLead({ name, phone, email: document.getElementById('q_email').value.trim(),
          timeline: document.getElementById('q_when').value, source: 'Website funnel', note: 'Started the funnel', status: 'New' });
        window.__ekLeadId = lead.id;
        window.EK.text(lead, 'Hi ' + name.split(' ')[0] + ', This is EK Designs. Got your countertop request. Reply here with photos of the space or pick a free measure time: lnlsolutions.github.io/ek-designs-demo/book.html');
      }
      if (n === 3) {
        const zip = document.getElementById('q_zip').value.trim();
        if (zip.replace(/\D/g, '').length < 5) { alert('A ZIP code so we know the drive.'); return; }
        const all = read(); if (all[0]) { all[0].project = q.project; all[0].zip = zip; write(all); }
      }
      set(n);
    };
    window.qBack = n => set(n);

    /* photos: shrink in the browser so they travel with the lead */
    const photoInput = document.getElementById('q_photos');
    const thumbBox = document.getElementById('q_thumbs');
    const photoNote = document.getElementById('q_photoNote');
    let photos = [];
    const shrink = file => new Promise(res => {
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 1000, s = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.62));
        };
        img.onerror = () => res(null);
        img.src = fr.result;
      };
      fr.onerror = () => res(null);
      fr.readAsDataURL(file);
    });
    const paintThumbs = () => {
      if (!thumbBox) return;
      thumbBox.innerHTML = photos.map((p, i) =>
        '<div class="th"><img src="' + p.data + '" alt="' + (p.name || 'photo') + '"><button type="button" onclick="qDropPhoto(' + i + ')" aria-label="Remove">×</button>'
        + '<span>' + (p.name || 'photo').slice(0, 22) + '</span></div>').join('');
      if (photoNote) photoNote.textContent = photos.length ? photos.length + ' of 4 added' : 'Up to 4 photos';
    };
    const savePhotos = () => {
      const all = read();
      if (all[0]) { all[0].photos = photos.slice(); write(all); }
    };
    window.qDropPhoto = i => { photos.splice(i, 1); paintThumbs(); savePhotos(); };
    if (photoInput) photoInput.addEventListener('change', async e => {
      const files = [...e.target.files].slice(0, Math.max(0, 4 - photos.length));
      for (const f of files) {
        if (!f.type.startsWith('image/')) continue;
        const data = await shrink(f);
        if (data) photos.push({ name: f.name, data, kb: Math.round(data.length * 0.75 / 1024) });
      }
      photoInput.value = '';
      paintThumbs(); savePhotos();
      if (files.length && photos.length >= 4) toastPhoto('Four is plenty. More photos can go by text.');
    });
    const toastPhoto = msg => {
      const el = document.createElement('div');
      el.textContent = msg;
      el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:24px;background:#241B0C;color:#F6EEE1;padding:10px 16px;border-radius:10px;font:600 13px Inter,sans-serif;z-index:9999;box-shadow:0 10px 30px rgba(0,0,0,.25)';
      document.body.appendChild(el); setTimeout(() => el.remove(), 2600);
    };

    window.qShow = () => {
      const sqft = Math.max(8, Number(document.getElementById('q_sqft').value) || 60);
      const edge = document.getElementById('q_edge').value;
      const rate = RATE[q.stone] || 78;
      const base = sqft * rate;
      const flat = 650;
      const extras = q.extras.map(k => EXTRA[k]).filter(Boolean);
      const extraTotal = extras.reduce((a, e) => a + e[1], 0);
      const edgeAdd = edge === 'Waterfall' ? sqft * 22 : edge === 'Mitered' ? sqft * 18 : 0;
      const total = base + flat + extraTotal + edgeAdd;
      const lo = Math.round(total * 0.95 / 100) * 100, hi = Math.round(total * 1.12 / 100) * 100;
      const name = (document.getElementById('q_name').value || '').trim().split(' ')[0] || 'there';
      const rows = [
        [q.stone + ' slab, ' + sqft + ' sq ft at $' + rate + ' installed', base],
        ['Template, fabrication and installation', flat]
      ].concat(edgeAdd ? [[edge + ' edge profile', edgeAdd]] : []).concat(extras);
      const html = '<div class="ekquote"><div class="eyebrow" style="margin-bottom:6px">Your estimated range</div>'
        + '<div class="big">$' + lo.toLocaleString() + ' to $' + hi.toLocaleString() + '</div>'
        + '<div class="fnote" style="margin-top:6px">' + q.project + ' · ' + q.stone + ' · ' + sqft + ' sq ft · ' + edge + ' edge</div>'
        + '<div style="border-top:1px solid var(--line);margin:14px 0 10px"></div>'
        + rows.map(r => '<div style="display:flex;justify-content:space-between;font-size:13.5px;padding:4px 0">'
            + '<span style="color:var(--muted)">' + r[0] + '</span><span style="font-weight:700">$' + Math.round(r[1]).toLocaleString() + '</span></div>').join('')
        + '<div class="fnote" style="margin-top:10px">This is a real range from our own pricing, not a teaser. The exact number comes from the free measure, because the slab you pick and the final square footage move it either way. It holds for 30 days.</div>'
        + '</div>'
        + '<h3 style="font-size:21px;margin:18px 0 4px">Thanks ' + name + '. Two ways to lock it in.</h3>'
        + '<div class="grid2" style="margin-top:12px">'
        + '<div class="opt" style="cursor:default"><b>Book the free measure</b><span>We template on site and confirm the exact price the same day.</span>'
        + '<a class="btn btn--gold" style="margin-top:10px;width:100%" href="book.html">Pick a time</a></div>'
        + '<div class="opt" style="cursor:default"><b>Text us your photos</b><span>Snap the kitchen and we will check the layout before the visit.</span>'
        + '<a class="btn btn--line" style="margin-top:10px;width:100%" href="sms:+14805254623">Text (480) 525-4623</a></div>'
        + '</div>'
        + '<div class="fnote" style="margin-top:12px;padding:10px 12px;background:#F3F7EE;border:1px solid #DCE7CE;border-radius:10px">A text just went to ' + (document.getElementById('q_phone').value || 'your phone') + ' with this range and the booking link, so it is in your pocket. Replies come straight to the shop.</div>'
        + (photos.length ? '<div class="fnote" style="margin-top:12px">' + photos.length + ' photo' + (photos.length > 1 ? 's' : '') + ' came with your request, so we can check the layout before we call.</div>' : '')
        + '<div class="fnote" style="margin-top:14px">Prefer to talk? Call <a href="tel:+14805254623" style="color:var(--gold3);font-weight:700">(480) 525-4623</a> and we will pick up.</div>';
      document.getElementById('qResult').innerHTML = html;
      const all = read();
      if (all[0]) { window.EK.msg(all[0].id, 'Your range came out ' + '$' + lo.toLocaleString() + ' to $' + hi.toLocaleString() + ' for ' + sqft + ' sq ft of ' + q.stone + '. Want me to book the free measure?'); }
      if (all[0]) { all[0].photos = photos.slice(); all[0].material = q.stone; all[0].sqft = sqft; all[0].edge = edge; all[0].extras = q.extras;
        all[0].estimate = [lo, hi]; all[0].status = 'Range shown'; all[0].project = q.project; write(all); }
      set(4);
    };
  }

  /* ---------- booking ---------- */
  const typeBox = document.getElementById('b_type');
  if (typeBox) {
    let type = 'Measure', day = '', time = '';
    const days = document.getElementById('b_days'), times = document.getElementById('b_times');
    const fmt = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const list = [];
    const start = new Date(); start.setDate(start.getDate() + 1);
    for (let i = 0; i < 16 && list.length < 8; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      if (d.getDay() === 0) continue;
      list.push(d);
    }
    days.innerHTML = list.map((d, i) => '<button data-d="' + d.toISOString().slice(0, 10) + '"' + (i === 0 ? ' class="on"' : '') + '>' + fmt(d) + '</button>').join('');
    times.innerHTML = ['8:00 AM', '10:30 AM', '1:00 PM', '3:00 PM'].map((t, i) => '<button data-t="' + t + '"' + (i === 1 ? ' class="on"' : '') + '>' + t + '</button>').join('');
    day = list[0].toISOString().slice(0, 10); time = '10:30 AM';
    typeBox.querySelectorAll('.opt').forEach(o => o.addEventListener('click', () => {
      typeBox.querySelectorAll('.opt').forEach(x => x.classList.remove('on')); o.classList.add('on'); type = o.dataset.v;
    }));
    days.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      days.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); day = b.dataset.d;
    }));
    times.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      times.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); time = b.dataset.t;
    }));
    window.bookNow = () => {
      const name = document.getElementById('b_name').value.trim();
      const phone = document.getElementById('b_phone').value.trim();
      const addr = document.getElementById('b_addr').value.trim();
      if (!name) { alert('Who is the appointment for?'); return; }
      if (phone.replace(/\D/g, '').length < 10) { alert('A 10 digit mobile number so we can text the confirmation.'); return; }
      if (type !== 'Showroom' && !addr) { alert('The address for the visit.'); return; }
      const b = readB();
      b.unshift({ id: 'B-' + (400 + b.length), type, date: day, time, name, phone, addr, note: document.getElementById('b_note').value.trim(), at: new Date().toISOString() });
      try { localStorage.setItem(BKEY, JSON.stringify(b)); } catch (e) {}
      addLead({ name, phone, project: type === 'Install' ? 'Existing job' : 'Kitchen', zip: (addr.match(/\d{5}/) || [''])[0],
        source: 'Booking page', status: 'Measure booked', note: type + ' on ' + day + ' at ' + time });
      const d = new Date(day + 'T12:00:00');
      document.getElementById('bDone').hidden = false;
      document.getElementById('bDone').innerHTML = '<div class="ekquote"><div class="eyebrow">You are booked</div>'
        + '<div class="big" style="font-size:24px">' + type + ' · ' + d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ' at ' + time + '</div>'
        + '<div class="fnote" style="margin-top:8px">' + name + ', you will get a text confirmation at ' + phone + ' and a reminder the day before. If anything changes, reply to that text.</div>'
        + '<div class="fnote" style="margin-top:8px">What to have ready: the cabinet fronts if they are in, the sink and faucet on site, and a clear path to the kitchen.</div></div>';
      document.getElementById('bDone').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
  }
})();
