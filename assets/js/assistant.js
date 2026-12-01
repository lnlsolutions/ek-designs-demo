/* EK Designs — stone assistant. Answers, qualifies, books. Appears on every page. */
(function () {
  'use strict';
  if (window.__ekAssistant) return; window.__ekAssistant = true;

  const fab = document.createElement('button');
  fab.id = 'ekFab'; fab.setAttribute('aria-label', 'Ask EK Designs'); fab.innerHTML = '✦';
  document.body.appendChild(fab);

  const chat = document.createElement('div');
  chat.id = 'ekChat';
  chat.innerHTML =
    '<div class="ekh"><div class="av">EK</div><div><b>EK Stone Assistant</b><span>Usually replies right away</span></div><button id="ekClose" aria-label="Close">×</button></div>' +
    '<div class="ekb" id="ekBody"></div>' +
    '<div class="ekf"><input id="ekIn" placeholder="Ask about stone, price or timing" aria-label="Message"><button id="ekSend" aria-label="Send">↑</button></div>' +
    '<div class="eknote">Free in-home measure · (480) 525-4623</div>';
  document.body.appendChild(chat);

  const body = chat.querySelector('#ekBody');
  const input = chat.querySelector('#ekIn');
  const say = (t, who) => {
    const d = document.createElement('div');
    d.className = 'msg ' + (who || 'bot');
    d.textContent = t;
    body.appendChild(d); body.scrollTop = body.scrollHeight;
    return d;
  };
  const quick = items => {
    const row = document.createElement('div');
    row.className = 'quick';
    items.forEach(([label, fn]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.onclick = () => { row.remove(); say(label, 'me'); fn(); };
      row.appendChild(b);
    });
    body.appendChild(row); body.scrollTop = body.scrollHeight;
  };

  let lead = {}, step = 0, opened = false;
  const RATE = { Quartz: 78, Granite: 62, Marble: 92, Quartzite: 105, Porcelain: 88 };

  function save(status) {
    if (!window.EK || !lead.name) return;
    try {
      window.EK.add({ name: lead.name, phone: lead.phone || '', project: lead.project || 'Kitchen',
        material: lead.stone || 'Undecided', sqft: lead.sqft || 60, timeline: lead.timeline || '',
        source: 'AI assistant', status: status || 'New', note: lead.note || 'Captured by the stone assistant' });
    } catch (e) {}
  }

  function greet() {
    body.innerHTML = '';
    lead = {}; step = 0;
    say('Hi, this is the EK Designs assistant. Are you pricing a countertop, or do you have a question about stone?');
    quick([['I want a price', () => askProject()],
           ['Book a free measure', () => { lead.intent = 'measure'; askProject(); }],
           ['Quartz or granite?', () => compare()],
           ['How long does it take?', () => timing()]]);
  }
  function askProject() {
    say('Happy to help. What are you working on?');
    quick([['Kitchen', () => askStone('Kitchen')], ['Bathroom', () => askStone('Bathroom')],
           ['Outdoor kitchen', () => askStone('Outdoor kitchen')], ['Fireplace or wall', () => askStone('Fireplace')],
           ['Commercial', () => askStone('Commercial')]]);
  }
  function askStone(project) {
    lead.project = project;
    say('Got it. Do you have a stone in mind?');
    quick([['Quartz', () => askSize('Quartz')], ['Granite', () => askSize('Granite')],
           ['Marble', () => askSize('Marble')], ['Quartzite', () => askSize('Quartzite')],
           ['Porcelain', () => askSize('Porcelain')], ['Not sure yet', () => askSize('Quartz')]]);
  }
  function askSize(stone) {
    lead.stone = stone;
    say('Roughly how many square feet? A typical kitchen is 50 to 70, a vanity is 12 to 20.');
    quick([['Around 20', () => price(20)], ['Around 40', () => price(40)], ['Around 60', () => price(60)],
           ['Around 90', () => price(90)], ['Not sure', () => price(60)]]);
  }
  function price(sqft) {
    lead.sqft = sqft;
    const rate = RATE[lead.stone] || 78;
    const total = sqft * rate + 650;
    const lo = Math.round(total * 0.95 / 100) * 100, hi = Math.round(total * 1.12 / 100) * 100;
    say('For a ' + sqft + ' square foot ' + lead.project.toLowerCase() + ' in ' + lead.stone.toLowerCase() +
        ', you are looking at roughly $' + lo.toLocaleString() + ' to $' + hi.toLocaleString() + ' installed. ' +
        'That includes the template, fabrication and install. The exact number comes from the free measure and holds for 30 days.');
    lead.note = sqft + ' sq ft ' + lead.stone + ' ' + lead.project.toLowerCase() + ', range $' + lo + ' to $' + hi;
    step = 1;
    say('What is your name?');
    quick([['Book the measure instead', () => { save('Measure requested'); location.href = 'book.html'; }]]);
  }
  function askPhone() {
    say('Thanks ' + (lead.name || '') + '. What is the best mobile number? I will text the range so you have it.');
    step = 2;
  }
  function finish() {
    save(lead.intent === 'measure' ? 'Measure requested' : 'New');
    say('Perfect, ' + (lead.name || '') + '. That is with the team. You will get a text at ' + (lead.phone || 'your number') +
        ' and someone will confirm the free measure. If you have photos of the space, text them to (480) 525-4623 and it speeds up the exact quote.');
    quick([['Pick a measure time', () => { location.href = 'book.html'; }],
           ['See the work', () => { location.href = 'gallery.html'; }]]);
    step = 9;
  }
  function compare() {
    say('Quartz is engineered, so it is consistent and never needs sealing. Granite is natural and handles heat best. Marble is the softest and the most beautiful. Quartzite looks like marble but is tougher. Porcelain is thin, modern and the only one we would put outdoors in full sun.');
    quick([['What does it cost?', () => askProject()], ['Book a showroom visit', () => { location.href = 'book.html'; }]]);
  }
  function timing() {
    say('Seven to ten business days from the measure to install on most jobs. The measure is free and takes about thirty minutes. Fabrication happens in our Laveen shop, so nothing sits in a third-party queue.');
    quick([['Book the measure', () => { location.href = 'book.html'; }], ['What does it cost?', () => askProject()]]);
  }
  function answer(t) {
    const q = t.toLowerCase();
    if (/price|cost|how much|quote|estimate|budget/.test(q)) { askProject(); return; }
    if (/quartz|granite|marble|quartzite|porcelain|stone|compare/.test(q) && !/book/.test(q)) { compare(); return; }
    if (/long|time|days|fast|when|timeline|schedule/.test(q)) { timing(); return; }
    if (/area|serve|drive|zip|where|location|far/.test(q)) {
      say('We are at 5800 S 67th Ave in Laveen and install across the valley, about 22 miles out: Phoenix, Scottsdale, Tempe, Chandler, Gilbert, Mesa, Glendale, Peoria, Goodyear, Avondale and Queen Creek.');
      quick([['Book a measure', () => { location.href = 'book.html'; }]]); return;
    }
    if (/hour|open|address|phone|call|contact/.test(q)) {
      say('Monday to Friday, 8 to 5, and Saturday by appointment. The shop is 5800 S 67th Ave, Laveen, AZ 85339, and the number is (480) 525-4623.');
      quick([['Book a showroom visit', () => { location.href = 'book.html'; }]]); return;
    }
    if (/book|appointment|measure|template|visit/.test(q)) { location.href = 'book.html'; return; }
    if (/review|rating|reference/.test(q)) {
      say('Five stars on Google across 38 reviews. Most of them mention the seams and the vein matching, which is the part we obsess over.');
      quick([['See the work', () => { location.href = 'gallery.html'; }]]); return;
    }
    if (/tear|remove|old|demo/.test(q)) {
      say('Yes, we tear out and haul away the old tops. It is a $450 line on the quote and we check the cabinets are level while we are there.');
      quick([['What does it cost?', () => askProject()]]); return;
    }
    if (/seal|maintain|stain|care/.test(q)) {
      say('Quartz and porcelain never need sealing. Granite and quartzite get sealed at install and we will recheck it free at six months. Marble needs a little more care with acids and red wine.');
      quick([['Book a measure', () => { location.href = 'book.html'; }]]); return;
    }
    if (/warrant|guarantee/.test(q)) {
      say('The fabrication and install are warranted for as long as you own the home, and the slab carries the manufacturer warranty. If a seam or a cutout ever fails, we come back.');
      return;
    }
    say('I can help with price, stone choice, timing, the service area or booking a measure. If it is something else, the shop answers at (480) 525-4623.');
    quick([['I want a price', () => askProject()], ['Book a measure', () => { location.href = 'book.html'; }], ['Quartz or granite?', () => compare()]]);
  }

  function handle(txt) {
    const t = (txt || '').trim(); if (!t) return;
    if (step === 1) { lead.name = t; askPhone(); return; }
    if (step === 2) { lead.phone = t; finish(); return; }
    answer(t);
  }

  function open() {
    chat.classList.add('open'); fab.classList.add('hide');
    if (!opened) { opened = true; greet(); }
    setTimeout(() => input.focus(), 120);
  }
  function close() { chat.classList.remove('open'); fab.classList.remove('hide'); }
  fab.onclick = () => (chat.classList.contains('open') ? close() : open());
  chat.querySelector('#ekClose').onclick = close;
  chat.querySelector('#ekSend').onclick = () => { const v = input.value; if (!v.trim()) return; say(v, 'me'); input.value = ''; setTimeout(() => handle(v), 320); };
  input.addEventListener('keydown', e => { if (e.key === 'Enter') chat.querySelector('#ekSend').click(); });

  /* open once, a few seconds in, so the site offers help instead of waiting to be found */
  let seen = false;
  try { seen = sessionStorage.getItem('ek_assistant_seen') === '1'; } catch (e) {}
  if (!seen) {
    setTimeout(() => {
      try { sessionStorage.setItem('ek_assistant_seen', '1'); } catch (e) {}
      open();
    }, 4200);
  }
})();
