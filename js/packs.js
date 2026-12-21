// McGangBang card packs: name prompt, pack rip, card reel, odds and pulls board.
(() => {
  const API = window.MGB_SUPABASE;
  const $ = (id) => document.getElementById(id);

  // Card art for each can. Colors only; the result always comes from the database.
  const CANS = {
    margarita: { name: 'Margarita',        rarity: 'Epic',      no: 5, c1: '#c6e85a', c2: '#3c7a1c', ink: '#21400e', fruit: 'lime' },
    paloma:    { name: 'Paloma',           rarity: 'Common',    no: 1, c1: '#ffa38f', c2: '#d6336c', ink: '#5c0f2a', fruit: 'grapefruit' },
    pepino:    { name: 'Pepino Limón',     rarity: 'Rare',      no: 3, c1: '#a6e6bf', c2: '#1f8a55', ink: '#0d3d25', fruit: 'cucumber' },
    jamaica:   { name: 'Jamaica Hibiscus', rarity: 'Rare',      no: 4, c1: '#f06aa0', c2: '#7a0f45', ink: '#3d0522', fruit: 'flower' },
    tamarindo: { name: 'Tamarindo',        rarity: 'Common',    no: 2, c1: '#e0a060', c2: '#7a3d10', ink: '#3a1a04', fruit: 'pod' },
    mangonada: { name: 'Mangonada',        rarity: 'Legendary', no: 6, c1: '#ffd34d', c2: '#f06a12', ink: '#6b1d00', fruit: 'mango' },
  };
  // Fallback public odds (replaced by the database's numbers when it loads).
  let odds = [
    { can_id: 'paloma', percent: 25 },    { can_id: 'tamarindo', percent: 25 },
    { can_id: 'pepino', percent: 18 },    { can_id: 'jamaica', percent: 15 },
    { can_id: 'margarita', percent: 10 }, { can_id: 'mangonada', percent: 7 },
  ];

  // ---------- Database calls ----------
  async function rpc(fn, body = {}) {
    const res = await fetch(`${API.url}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: API.key, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const err = new Error((data && data.message) || `Request failed (${res.status})`);
      err.code = data && data.code;
      throw err;
    }
    return data;
  }

  // ---------- Card art ----------
  function fruitSVG(kind, c) {
    switch (kind) {
      case 'lime': return `<circle cx="50" cy="118" r="17" fill="${c.c1}" stroke="#fff" stroke-width="3"/>
        <g stroke="#fff" stroke-width="2">${[0,60,120].map(a=>`<line x1="50" y1="118" x2="${50+15*Math.cos(a*Math.PI/180)}" y2="${118+15*Math.sin(a*Math.PI/180)}"/><line x1="50" y1="118" x2="${50-15*Math.cos(a*Math.PI/180)}" y2="${118-15*Math.sin(a*Math.PI/180)}"/>`).join('')}</g>`;
      case 'grapefruit': return `<circle cx="50" cy="118" r="17" fill="#ff7b7b" stroke="#ffe0d6" stroke-width="4"/>
        <g stroke="#ffe0d6" stroke-width="1.6">${[0,45,90,135].map(a=>`<line x1="${50-14*Math.cos(a*Math.PI/180)}" y1="${118-14*Math.sin(a*Math.PI/180)}" x2="${50+14*Math.cos(a*Math.PI/180)}" y2="${118+14*Math.sin(a*Math.PI/180)}"/>`).join('')}</g>`;
      case 'cucumber': return `<ellipse cx="50" cy="118" rx="18" ry="16" fill="#e8ffe9" stroke="#2c8a50" stroke-width="4"/>
        <g fill="#9ed6a8">${[[44,112],[56,112],[44,124],[56,124],[50,118]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="2.2" ry="3.4"/>`).join('')}</g>`;
      case 'flower': return `<g fill="#ff4f8b" stroke="#fff" stroke-width="1.5">${[0,72,144,216,288].map(a=>`<ellipse cx="50" cy="106" rx="7" ry="12" transform="rotate(${a} 50 118)"/>`).join('')}</g><circle cx="50" cy="118" r="4" fill="#ffd166"/>`;
      case 'pod': return `<path d="M30 126 q6 -22 20 -16 q10 -12 20 4 q-4 18 -20 14 q-12 10 -20 -2z" fill="#8b4a17" stroke="#f4d2a6" stroke-width="2.5"/>
        <circle cx="42" cy="118" r="2.5" fill="#f4d2a6"/><circle cx="52" cy="116" r="2.5" fill="#f4d2a6"/><circle cx="61" cy="117" r="2.5" fill="#f4d2a6"/>`;
      case 'mango': return `<path d="M50 100 c16 0 22 14 18 26 c-4 12 -22 14 -30 6 c-8 -8 -6 -32 12 -32z" fill="#ffb51f" stroke="#fff" stroke-width="2.5"/>
        <path d="M52 100 q6 -8 14 -6 q-4 6 -14 6z" fill="#3c9a3c"/><path d="M44 128 l3 -6 l3 5 l3 -6 l3 6" fill="none" stroke="#d62828" stroke-width="2"/>`;
    }
    return '';
  }

  function canSVG(id) {
    const c = CANS[id];
    return `<svg viewBox="0 0 100 220" class="can-svg" aria-hidden="true">
      <defs>
        <linearGradient id="body-${id}" x1="0" x2="1">
          <stop offset="0" stop-color="${c.c2}"/><stop offset=".35" stop-color="${c.c1}"/>
          <stop offset=".55" stop-color="${c.c1}"/><stop offset="1" stop-color="${c.c2}"/>
        </linearGradient>
        <linearGradient id="metal-${id}" x1="0" x2="1">
          <stop offset="0" stop-color="#8d8d8d"/><stop offset=".4" stop-color="#f2f2f2"/><stop offset="1" stop-color="#7a7a7a"/>
        </linearGradient>
      </defs>
      <rect x="22" y="18" width="56" height="10" rx="3" fill="url(#metal-${id})"/>
      <path d="M18 34 q0 -6 6 -8 h52 q6 2 6 8 v158 q0 8 -8 10 h-48 q-8 -2 -8 -10z" fill="url(#body-${id})"/>
      <rect x="18" y="64" width="64" height="4" fill="#fff" opacity=".55"/>
      <rect x="18" y="164" width="64" height="4" fill="#fff" opacity=".55"/>
      ${fruitSVG(c.fruit, c)}
      <text x="50" y="56" text-anchor="middle" font-family="Oswald, sans-serif" font-weight="700" font-size="15" fill="#fff" letter-spacing="1">TALL</text>
      <text x="50" y="186" text-anchor="middle" font-family="Oswald, sans-serif" font-weight="600" font-size="9" fill="#fff" letter-spacing="1.5">24 FL OZ</text>
      <path d="M30 40 v120" stroke="#fff" stroke-width="5" opacity=".25" stroke-linecap="round"/>
      <rect x="22" y="200" width="56" height="6" rx="3" fill="url(#metal-${id})"/>
    </svg>`;
  }

  window.MGB_cardHTML = (id, cls) => cardHTML(id, cls);
  function cardHTML(id, extraClass = '') {
    const c = CANS[id];
    return `<div class="card rarity-${c.rarity.toLowerCase()} ${extraClass}" style="--c1:${c.c1};--c2:${c.c2};--ink:${c.ink}">
      <div class="card-top"><span>${c.rarity}</span><span>No. ${String(c.no).padStart(2, '0')}/06</span></div>
      <div class="card-art">${canSVG(id)}</div>
      <div class="card-name">${c.name}</div>
      <div class="card-foot">McGangBang &middot; Series 1</div>
      <div class="card-holo"></div>
    </div>`;
  }

  // ---------- Modals ----------
  function openModal(m) {
    m.hidden = false;
    requestAnimationFrame(() => m.classList.add('show'));
  }
  function closeModal(m) {
    m.classList.remove('show');
    setTimeout(() => { m.hidden = true; }, 220);
  }
  document.querySelectorAll('.modal').forEach((m) => {
    m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(m); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.modal.show').forEach(closeModal);
  });

  const nameModal = $('nameModal');
  const nameForm = $('nameForm');
  const nameInput = $('nameInput');
  const nameError = $('nameError');
  const nameSubmit = $('nameSubmit');
  let lastName = '';

  function askName() {
    nameError.hidden = true;
    nameInput.value = '';
    openModal(nameModal);
    setTimeout(() => nameInput.focus(), 80);
  }
  // Packs closed for the tournament: everyone's latest pull is their can.
  // To reopen, set this to false (and re-grant open_pack in Supabase).
  const PACKS_CLOSED = true;
  window.MGB_PACKS_CLOSED = PACKS_CLOSED;   // packshow.js skips the auto-open animation
  if (PACKS_CLOSED) {
    const packEl = $('pack'), hint = document.querySelector('.pack-hint');
    packEl.classList.add('closed');
    packEl.setAttribute('aria-label', 'Packs are closed');
    $('openPackBtn').disabled = true;
    $('openPackBtn').textContent = 'Packs Closed';
    packEl.addEventListener('click', () => {
      packEl.classList.remove('nope'); void packEl.offsetWidth; packEl.classList.add('nope');
      if (hint) { hint.textContent = 'Sorry, packs are closed'; hint.classList.add('flash'); setTimeout(() => hint.classList.remove('flash'), 1200); }
    });
  } else {
    $('pack').addEventListener('click', askName);
    $('openPackBtn').addEventListener('click', askName);
  }

  nameForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    if (!name) return;
    lastName = name;
    nameSubmit.disabled = true;
    nameSubmit.textContent = 'Checking…';
    nameError.hidden = true;
    try {
      const rows = await rpc('open_pack', { p_code: name });
      const pull = rows && rows[0];
      if (!pull) throw new Error('No result');
      closeModal(nameModal);
      runRip(pull);
    } catch (err) {
      nameError.textContent = err.code === 'P0001'
        ? `No pack with the name "${name}". Check the spelling.`
        : err.code === '42501'
          ? 'Packs are closed for the Invitational.'
          : "Couldn't reach the clubhouse. Check your signal and try again.";
      nameError.hidden = false;
      nameForm.classList.remove('nope'); void nameForm.offsetWidth; nameForm.classList.add('nope');
    } finally {
      nameSubmit.disabled = false;
      nameSubmit.textContent = 'Rip It Open';
    }
  });

  // ---------- Odds ----------
  async function loadOdds() {
    try { odds = await rpc('get_odds'); } catch (_) { /* keep fallback */ }
    $('oddsBody').innerHTML = odds.map((o) => {
      const c = CANS[o.can_id];
      if (!c) return '';
      return `<tr><td><span class="odds-swatch" style="background:linear-gradient(135deg,${c.c1},${c.c2})"></span>${c.name}</td>
        <td><span class="rarity-pill rarity-${c.rarity.toLowerCase()}">${c.rarity}</span></td>
        <td class="odds-pct">${Number(o.percent).toFixed(o.percent % 1 ? 1 : 0)}%</td></tr>`;
    }).join('');
  }
  $('oddsBtn').addEventListener('click', () => openModal($('oddsModal')));
  loadOdds();

  // ---------- Pulls board ----------
  async function loadPulls() {
    const list = $('pullsList');
    try {
      const rows = await rpc('get_pulls');
      if (!rows.length) { list.innerHTML = '<li class="pulls-empty">No packs yet.</li>'; return; }
      list.innerHTML = rows.map((r) => {
        if (!r.can_id) return `<li class="pull sealed"><span class="pull-name">${r.player_name}</span><span class="pull-can">Sealed</span></li>`;
        const c = CANS[r.can_id];
        return `<li class="pull" style="--c1:${c.c1};--c2:${c.c2}">
          <span class="pull-name">${r.player_name}<small class="pull-count">${r.pull_count} ${r.pull_count === 1 ? 'pack' : 'packs'}</small></span>
          <span class="pull-can"><span class="odds-swatch" style="background:linear-gradient(135deg,${c.c1},${c.c2})"></span>${c.name}</span>
          <span class="rarity-pill rarity-${c.rarity.toLowerCase()}">${c.rarity}</span></li>`;
      }).join('');
    } catch (_) {
      list.innerHTML = '<li class="pulls-empty">Couldn\'t load the pulls right now.</li>';
    }
  }
  loadPulls();
  setInterval(loadPulls, 30000);

  // ---------- Foil pack edges: zig-zag teeth on the top and bottom seals ----------
  function teeth(n, depth, bottom) {
    const pts = [];
    for (let i = 0; i <= n * 2; i++) {
      const x = (i / (n * 2)) * 100;
      const y = i % 2 ? depth : 0;
      pts.push(bottom ? `${x}% calc(100% - ${y}px)` : `${x}% ${y}px`);
    }
    return bottom
      ? `polygon(0 0, 100% 0, ${pts.reverse().join(', ')})`
      : `polygon(${pts.join(', ')}, 100% 100%, 0 100%)`;
  }
  // (top/body edges are cut in js/packtear.js, which also handles the ragged tear)

  // ---------- The rip ----------
  const rip = $('rip');
  const ripPack = $('ripPack');
  const reel = $('reel');
  const ripResult = $('ripResult');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function weightedPick() {
    const total = odds.reduce((a, o) => a + Number(o.percent), 0);
    let r = Math.random() * total;
    for (const o of odds) { r -= Number(o.percent); if (r < 0) return o.can_id; }
    return odds[0].can_id;
  }

  function confetti(colors, n = 140) {
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 2.4 + Math.random() * 2.4 + 's';
      c.style.animationDelay = Math.random() * .8 + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 6000);
    }
  }

  async function runRip(pull) {
    const c = CANS[pull.can_id];
    const rarity = c.rarity.toLowerCase();
    rip.className = 'rip';
    rip.hidden = false;
    ripResult.hidden = true;
    reel.innerHTML = '';
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => rip.classList.add('show'));

    // 1. Pack shakes, top tears off, pack drops away.
    ripPack.hidden = false;
    ripPack.className = 'rip-pack';
    if (window.MGB_tear) window.MGB_tear(ripPack.querySelector('.foil-pack')).reset();
    await wait(350);
    ripPack.classList.add('shake');
    await wait(1100);
    const tearer = window.MGB_tear && window.MGB_tear(ripPack.querySelector('.foil-pack'));
    ripPack.classList.add('tearing');      // tear runs left to right, rarity light leaks out
    if (tearer) await window.MGB_tween(1300, (k) => tearer.set(window.MGB_tearEase(k)));
    else await wait(1150);
    ripPack.classList.add('torn');         // top is flicked off, light bursts out
    if (tearer) { window.MGB_tween(750, (k) => tearer.set(1, k)); }
    await wait(1000);
    ripPack.classList.add('gone');
    await wait(450);
    ripPack.hidden = true;

    // 2. The reel: a strip of cards slides past and slows down on the pull.
    const COUNT = 44, WIN = 38;
    const ids = Array.from({ length: COUNT }, (_, i) => (i === WIN ? pull.can_id : weightedPick()));
    // Make the near-misses sting: put a Legendary right next to the winner if it isn't one.
    if (pull.can_id !== 'mangonada') ids[WIN + 1] = 'mangonada';
    const track = document.createElement('div');
    track.className = 'reel-track';
    track.innerHTML = ids.map((id, i) => cardHTML(id, i === WIN ? 'target' : '')).join('');
    reel.innerHTML = '<div class="reel-marker"></div>';
    reel.appendChild(track);
    reel.classList.add('show');

    const first = track.children[0];
    const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
    const cardW = first.getBoundingClientRect().width;
    const jitter = (Math.random() - .5) * cardW * .6;
    const dist = WIN * step + cardW / 2 - reel.clientWidth / 2 + jitter;
    track.style.transform = 'translateX(0)';
    void track.offsetWidth;
    track.style.transition = 'transform 5.4s cubic-bezier(.12,.75,.12,1)';
    track.style.transform = `translateX(${-dist}px)`;
    await wait(5600);

    // 3. Snap to center, lift the winning card, celebrate by rarity.
    track.style.transition = 'transform .45s ease';
    track.style.transform = `translateX(${-(WIN * step + cardW / 2 - reel.clientWidth / 2)}px)`;
    await wait(450);
    track.children[WIN].classList.add('won');
    rip.classList.add('landed', `rip-${rarity}`);
    if (rarity === 'legendary') confetti(['#ffd34d', '#f06a12', '#fff4c2', '#c9a54c'], 180);
    else if (rarity === 'epic') confetti(['#b06ad9', '#e0a060', '#f5efe0'], 110);
    await wait(500);
    showResult(pull, c);
    loadPulls();
  }

  function showResult(pull, c) {
    $('ripRarity').textContent = c.rarity;
    $('ripRarity').className = `rip-rarity rarity-pill rarity-${c.rarity.toLowerCase()}`;
    $('ripHeadline').textContent = `${pull.player_name} pulled ${c.name}`;
    $('ripNote').textContent = pull.pull_count > 1
      ? `Pack #${pull.pull_count}. This is your can now. Rip again if you dare.`
      : `Your VMC ${c.name} tall can is waiting at the first tee.`;
    $('ripAgain').hidden = false;
    ripResult.hidden = false;
  }

  $('ripAgain').addEventListener('click', async () => {
    $('ripAgain').hidden = true;
    rip.classList.remove('show');
    await wait(300);
    rip.hidden = true; rip.className = 'rip'; reel.classList.remove('show');
    try {
      const rows = await rpc('open_pack', { p_code: lastName });
      runRip(rows[0]);
    } catch (_) { document.body.style.overflow = ''; askName(); }
  });

  $('ripDone').addEventListener('click', () => {
    rip.classList.remove('show');
    document.body.style.overflow = '';
    setTimeout(() => { rip.hidden = true; rip.className = 'rip'; reel.classList.remove('show'); }, 300);
  });

  // Pack on the page tilts toward the cursor.
  const pack = $('pack');
  pack.addEventListener('mousemove', (e) => {
    const r = pack.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    pack.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 22}deg)`;
  });
  pack.addEventListener('mouseleave', () => { pack.style.transform = ''; });
})();
