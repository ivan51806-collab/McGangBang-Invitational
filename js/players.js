// ---------------------------------------------------------------
// THE FIELD: edit the players here. Leave anything you don't know
// as null or '' and the card just skips it.
//   last:      last name (optional)
//   nickname:  shown in quotes under the name
//   handicap:  a number (e.g. 18.4), or null for "TBD"
//   photo:     a file in images/players/, or null to show their initial
//   hometown, age
//   rounds:    which days they're playing, e.g. [1, 2]
//   odds:      odds to win, e.g. '250-1'
//   bio:       the scouting report
//   strength / weakness: one-liners for the profile
//   bag:       { driver: '', putter: '', ball: '' }
// ---------------------------------------------------------------
const PLAYERS = [
  {
    name: 'Ivan', last: 'Gonzalez', nickname: 'MooFarm', handicap: 32.9, photo: 'ivan.webp?v=2',
    hometown: 'Pacoima', age: 24, rounds: [1, 2], odds: null,
    bio: `The 24-year-old comes out of Pacoima with a 32.9 handicap and a flair for the dramatic. ` +
         `If Naggi is the Master Shifu of golf, MooFarm is his Oogway: the teacher behind the teacher and the source of all the wisdom. ` +
         `The first drive of the day is anybody's guess, but give him a tree to go around and a gap the size of a mailbox and he'll find it.`,
    strength: 'The hero shot.',
    weakness: 'The first drive.',
  },
  {
    name: 'Edward', last: 'Salazar', nickname: 'Sus', handicap: null, photo: 'edward.webp',
    hometown: 'Fernangeles Park', age: 25, rounds: [1], odds: null,
    bio: `The newest and brightest recruit to the golf gang, the 25-year-old out of Fernangeles Park tees it up in Round 1 with a handicap still to be determined. ` +
         `If MooFarm is Oogway and Naggi is Shifu, then Sus is Po: the unlikely hero nobody saw coming, slow and controlled with every swing. ` +
         `Don't let the shades fool you. The kid is ready.`,
    strength: 'Slow and controlled.',
    weakness: 'Golf in jeans.',
  },
  {
    name: 'Carlos', last: 'Regaldo Figueroa', nickname: 'A7X712', handicap: 17.3, photo: 'carlos.webp',
    hometown: 'All of Mexico', age: 24, rounds: [1, 2, 3], odds: null,
    bio: `The 24-year-old representing all of Mexico tees it up in all three rounds with a 17.3 handicap and a caffeine intake no doctor would sign off on. ` +
         `A passionate try-hard who takes every shot like it's the final hole of a major. Look out for him.`,
    strength: 'Obsession with golf.',
    weakness: 'The tee box. Never his swing, always the tee box.',
  },
  {
    name: 'Brandon', last: 'Vindel', nickname: 'Bobber', handicap: 41.1, photo: 'brandon.webp',
    hometown: 'Numbani', age: 24, rounds: [1, 2, 3], odds: null,
    bio: `The 24-year-old out of Numbani is, by unanimous decision, the sexiest golfer in the field. ` +
         `Bobber carries a 41.1 handicap and the coolest head on the course into all three rounds: triple bogey or tap-in birdie, the vibe never changes. ` +
         `You can't rattle him, you can't rage-bait him, and you definitely can't out-dress him. He is, and always will be, the Doug in all of our lives.`,
    strength: 'Anti rage bait.',
    weakness: 'tiger_golf_tv',
  },
  {
    name: 'Anthony', last: 'Rios', nickname: 'E', handicap: 33.3, photo: 'anthony.webp',
    hometown: 'Arleta', age: 24, rounds: [1, 3], odds: null,
    bio: `The 24-year-old out of Arleta arrives at his first Invitational carrying a 33.3 handicap. ` +
         `Loves to use the words "Bitch" and "My Guy." And if you're Ivan, he will constantly remind you that you are pointing left.`,
    strength: 'Unbreakable confidence in himself.',
    weakness: 'The club. Every time. Just ask him.',
  },
  {
    name: 'Alan', last: 'Hernandez', nickname: 'Naggi', handicap: 41.1, photo: 'alan.webp',
    hometown: 'Poly Band', age: 24, rounds: [1, 2, 3], odds: null,
    bio: `The 24-year-old arrives with a 41.1 handicap that tells you nothing about what he can do with a wood in his hands. ` +
         `Calm, patient and quietly dangerous, he is the Master Shifu of golf: small moves, big wisdom, and a fairway wood that does exactly what he tells it to. ` +
         `Playing all three rounds. Underestimate him at your own risk, and buckle up if you're riding in his cart. It's the scariest seat on the course.`,
    strength: 'Range rat.',
    weakness: 'Not Enough Practice Swings',
  },
];

const ROUNDS = {
  1: { course: 'Scholl Canyon', date: 'Mon, Dec 21', tee: '7:10 AM' },
  2: { course: 'The Zaharias', date: 'Tue, Dec 22', tee: '7:20 AM' },
  3: { course: 'Hansen Dam', date: 'Wed, Dec 23', tee: '10:40 AM' },
};

(function () {
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const grid = document.getElementById('playersGrid');
  const fullName = (p) => p.name + (p.last ? ' ' + p.last : '');
  const hcpText = (p) => (p.handicap === null || p.handicap === undefined || p.handicap === '') ? 'TBD'
    : (Number(p.handicap) < 0 ? '+' + Math.abs(p.handicap) : String(p.handicap));
  const photoHTML = (p) => p.photo
    ? `<img src="images/players/${esc(p.photo)}" alt="${esc(fullName(p))}" decoding="async">`
    : `<span class="pc-initial">${esc(p.name[0])}</span>`;
  const roundsHTML = (p) => `<div class="pc-rounds" aria-label="Rounds entered">${[1, 2, 3].map((r) =>
    `<span class="${(p.rounds || []).includes(r) ? 'in' : ''}" title="${ROUNDS[r].course}">R${r}</span>`).join('')}</div>`;

  if (grid) {
  grid.innerHTML = PLAYERS.map((p, i) => `
      <article class="player-card" style="--i:${i}" tabindex="0" role="button" data-i="${i}" aria-label="Open ${esc(fullName(p))}'s profile">
        <div class="pc-photo">
          ${photoHTML(p)}
          <div class="pc-hcp"><span>HCP</span><b>${esc(hcpText(p))}</b></div>
          <div class="pc-no">No. ${String(i + 1).padStart(2, '0')}</div>
        </div>
        <div class="pc-body">
          <h2 class="pc-name">${esc(fullName(p))}</h2>
          ${p.nickname ? `<p class="pc-nick">&ldquo;${esc(p.nickname)}&rdquo;</p>` : ''}
          ${p.hometown ? `<p class="pc-home">${esc(p.hometown)}</p>` : ''}
          ${roundsHTML(p)}
          <span class="pc-rule" aria-hidden="true"></span>
          <p class="pc-bio">${p.bio ? esc(p.bio.split('. ')[0].replace(/\.?$/, '.')) : 'Scouting report coming soon.'}</p>
          <span class="pc-more">View Profile &rarr;</span>
        </div>
      </article>`).join('');

  // Bring the cards in only once their photos are ready (max ~0.7s), so they
  // don't appear empty and then have the pictures pop in. A photo that is
  // still slow after that fades in on its own.
  const imgs = [...grid.querySelectorAll('.pc-photo img')];
  imgs.forEach((im) => {
    if (!im.complete) { im.classList.add('loading'); im.addEventListener('load', () => im.classList.remove('loading'), { once: true }); }
  });
  Promise.race([
    Promise.all(imgs.map((im) => (im.decode ? im.decode().catch(() => {}) : null))),
    new Promise((r) => setTimeout(r, 700)),
  ]).then(() => grid.classList.add('ready'));
  }

  // ---------- Full profile ----------
  // Works on any page: if the page has no profile sheet yet, add one.
  if (!document.getElementById('profile')) {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="profile" id="profile" hidden role="dialog" aria-modal="true" aria-labelledby="profileName">
        <div class="profile-backdrop" data-close></div>
        <div class="profile-card">
          <button class="profile-x" type="button" data-close aria-label="Close">&times;</button>
          <div class="profile-body" id="profileBody"></div>
        </div>
      </div>`);
  }
  const prof = document.getElementById('profile');
  const body = document.getElementById('profileBody');
  let pulls = null;

  async function loadPulls() {
    const cfg = window.MGB_SUPABASE;
    if (!cfg) return;
    try {
      const r = await fetch(`${cfg.url}/rest/v1/rpc/get_pulls`, {
        method: 'POST', headers: { apikey: cfg.key, 'Content-Type': 'application/json' }, body: '{}',
      });
      if (r.ok) { const j = await r.json(); pulls = Array.isArray(j) ? j : null; }
    } catch (e) { /* the can just shows as unknown */ }
  }
  loadPulls();

  // ---------- Scorecards (hole by hole, from the Score Master page) ----------
  const fmtPar = (v) => (v === 0 ? 'E' : v > 0 ? `+${v}` : String(v));
  const tonePar = (v) => (v == null ? 'none' : v < 0 ? 'under' : v > 0 ? 'over' : 'even');
  // one round's numbers and its front/back nine tables
  function roundCard(p, r) {
    const INFO = window.MGB_ROUND_INFO, I = INFO[r], pars = I.pars;
    const sums = window.MGB_summarize ? window.MGB_summarize(window.MGB_holes || []) : [];
    const s = sums.find((x) => x.player === p.name && x.round === r) || null;
    const card = s ? s.card : Array(18).fill(null);
    const cell = (i) => {
      const v = card[i]; if (v == null) return '<td></td>';
      const d = pars ? v - pars[i] : 0;
      const k = !pars ? '' : d <= -2 ? 'eagle' : d === -1 ? 'birdie' : d === 1 ? 'bogey' : d >= 2 ? 'double' : 'par';
      return `<td><span class="sc-s ${k}">${v}</span></td>`;
    };
    const sum = (a, b, arr) => { const xs = arr.slice(a, b).filter((v) => v != null); return xs.length ? xs.reduce((x, y) => x + y, 0) : ''; };
    const nine = (a, label) => `
        <table class="sc-t">
          <tr class="sc-hole"><th>Hole</th>${Array.from({ length: 9 }, (_, i) => `<td>${a + i + 1}</td>`).join('')}<td class="sc-sum">${label}</td></tr>
          <tr class="sc-par"><th>Par</th>${Array.from({ length: 9 }, (_, i) => `<td>${pars ? pars[a + i] : '–'}</td>`).join('')}<td class="sc-sum">${pars ? sum(a, a + 9, pars) : '–'}</td></tr>
          <tr class="sc-score"><th>Score</th>${Array.from({ length: 9 }, (_, i) => cell(a + i)).join('')}<td class="sc-sum">${sum(a, a + 9, card)}</td></tr>
        </table>`;
    return { I, s, tables: `<div class="sc-scroll">${nine(0, 'Out')}${nine(9, 'In')}</div>` };
  }

  // all rounds, stacked (inside the full profile on the Players page)
  function scorecardsHTML(p) {
    if (!window.MGB_ROUND_INFO) return '';
    const cards = (p.rounds || []).map((r) => {
      const { I, s, tables } = roundCard(p, r);
      const head = s
        ? `<span class="sc-tot ${tonePar(s.to_par)}">${s.to_par == null ? '' : fmtPar(s.to_par)}</span><span class="sc-meta">${s.strokes} strokes · ${s.thru === 18 ? 'Final' : (window.MGB_isWD && window.MGB_isWD(p.name, r) ? 'WD after ' : 'Thru ') + s.thru}</span>`
        : `<span class="sc-meta">${I.day.split(',')[0]} · ${I.tee}</span>`;
      return `<div class="sc">
        <div class="sc-head"><b>Round ${r}<small>${I.course}</small></b><span class="sc-right">${head}</span></div>
        ${tables}
      </div>`;
    });
    return cards.length ? cards.join('') : '<p class="pf-muted">Not entered in a round yet.</p>';
  }

  // the leaderboard version: one round at a time, with that day's total up top
  function scoreViewHTML(i, r) {
    const p = PLAYERS[i];
    const rounds = (p.rounds || []).length ? p.rounds : [r];
    if (!rounds.includes(r)) r = rounds[0];
    const { I, s, tables } = roundCard(p, r);
    const big = s && s.to_par != null ? fmtPar(s.to_par) : (s ? s.strokes : '–');
    const status = !s ? `Tees off ${I.day.split(',')[0]} · ${I.tee}` : s.thru === 18 ? 'Final' : window.MGB_isWD && window.MGB_isWD(p.name, r) ? `Withdrew after ${s.thru}` : `Thru ${s.thru}`;
    return `
      <div class="scv" data-i="${i}" data-r="${r}">
        <div class="scv-head">
          ${p.photo ? `<img src="images/players/${esc(p.photo)}" alt="">` : `<span class="scv-init">${esc(p.name[0])}</span>`}
          <div><h2 id="profileName">${esc(fullName(p))}</h2>${p.nickname ? `<p>&ldquo;${esc(p.nickname)}&rdquo;</p>` : ''}</div>
        </div>
        <div class="scv-tabs" role="tablist">${rounds.map((x) =>
          `<button type="button" role="tab" data-scr="${x}" class="${x === r ? 'on' : ''}" aria-selected="${x === r}">Round ${x}<small>${window.MGB_ROUND_INFO[x].short}</small></button>`).join('')}</div>
        <div class="scv-total">
          <div class="scv-big ${s && s.to_par != null ? tonePar(s.to_par) : 'none'}">${big}</div>
          <div class="scv-facts">
            <span><small>Strokes</small><b>${s ? s.strokes : '–'}</b></span>
            <span><small>Status</small><b>${status}</b></span>
          </div>
          <p class="scv-course">${I.course}<i class="dot"></i>${I.day}<i class="dot"></i>Par ${I.par}</p>
        </div>
        <div class="sc">${tables}</div>
        <button type="button" class="scv-more" data-profile="${i}">Full player profile &rarr;</button>
      </div>`;
  }

  function stat(label, value) {
    return `<div class="pf-stat"><dt>${label}</dt><dd>${esc(value)}</dd></div>`;
  }

  function open(i) {
    const p = PLAYERS[i];
    const pull = (pulls || []).find((x) => x.player_name && x.player_name.toLowerCase() === p.name.toLowerCase());
    const can = pull && pull.can_id
      ? `<span class="rarity-pill rarity-${esc(pull.rarity.toLowerCase())}">${esc(pull.rarity)}</span> <b>${esc(pull.can_name)}</b>`
      : `<span class="pf-muted">Hasn't ripped a pack yet</span>`;
    const entered = (p.rounds || []).length
      ? p.rounds.map((r) => `<li><b>Round ${r}</b> &middot; ${ROUNDS[r].course}<span>${ROUNDS[r].date} &middot; ${ROUNDS[r].tee}</span></li>`).join('')
      : '<li class="pf-muted">To be confirmed</li>';
    const bag = p.bag ? Object.entries(p.bag).filter(([, v]) => v).map(([k, v]) => stat(k, v)).join('') : '';

    body.innerHTML = `
      <div class="pf-photo">${photoHTML(p)}<div class="pc-hcp"><span>HCP</span><b>${esc(hcpText(p))}</b></div></div>
      <div class="pf-info">
        <p class="eyebrow">No. ${String(i + 1).padStart(2, '0')} &middot; The Field</p>
        <h2 class="pf-name" id="profileName">${esc(fullName(p))}</h2>
        ${p.nickname ? `<p class="pc-nick">&ldquo;${esc(p.nickname)}&rdquo;</p>` : ''}
        <dl class="pf-stats">
          ${stat('Age', p.age ?? '—')}
          ${stat('Hometown', p.hometown || '—')}
          ${stat('Handicap', hcpText(p))}
          ${stat('Appearances', '1st · Debut')}
          ${p.odds ? stat('Odds to Win', p.odds) : ''}
        </dl>
        <h3 class="pf-h">Scouting Report</h3>
        <p class="pf-bio">${esc(p.bio || 'Scouting report coming soon.')}</p>
        ${p.strength || p.weakness ? `<div class="pf-sw">
          ${p.strength ? `<div><h4>Strength</h4><p>${esc(p.strength)}</p></div>` : ''}
          ${p.weakness ? `<div><h4>Weakness</h4><p>${esc(p.weakness)}</p></div>` : ''}
        </div>` : ''}
      </div>
      <div class="pf-cards">
        <div class="pf-cols">
          <div><h3 class="pf-h">Rounds Entered</h3><ul class="pf-rounds">${entered}</ul></div>
          <div><h3 class="pf-h">Current Can</h3><p class="pf-can">${can}</p></div>
        </div>
        ${bag ? `<h3 class="pf-h">In the Bag</h3><dl class="pf-stats pf-bag">${bag}</dl>` : ''}
        <h3 class="pf-h">Scorecards</h3>
        ${scorecardsHTML(p)}
      </div>`;
    prof.classList.remove('is-score');
    present();
  }
  function openScore(i, r) {
    body.innerHTML = scoreViewHTML(i, r);
    prof.classList.add('is-score');
    present();
  }
  function present() {
    clearTimeout(hideTimer);
    if (window.mgbCloseMenu) window.mgbCloseMenu();
    lockScroll();
    prof.hidden = false;
    prof.querySelector('.profile-card').scrollTop = 0;
    // Let the photo decode first so the slide-up isn't interrupted mid-animation
    const img = body.querySelector('img');
    const ready = img && img.decode ? Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 300))]) : Promise.resolve();
    ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => prof.classList.add('show'))));
    prof.querySelector('.profile-x').focus({ preventScroll: true });
  }
  let hideTimer;
  // Plain overflow lock (iOS 16+ respects it). Pinning <body> with position:fixed made
  // Safari's toolbar and the page jump when the sheet closed.
  const lockScroll = () => document.documentElement.classList.add('scroll-locked');
  const unlockScroll = () => document.documentElement.classList.remove('scroll-locked');
  function close() {
    prof.classList.remove('show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { prof.hidden = true; unlockScroll(); }, 420);
  }
  if (grid) grid.addEventListener('click', (e) => { const c = e.target.closest('.player-card'); if (c) open(+c.dataset.i); });
  // Anywhere on the site (leaderboard, score strip…): a link to players.html#name
  // pulls that player's card up right here instead of changing pages.
  // Leaderboard rows and the score strip carry data-sc="<round>": those open the
  // scorecard view (that day's total + scorecard, switchable by round).
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="players.html#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const want = a.getAttribute('href').split('#')[1].toLowerCase();
    const i = PLAYERS.findIndex((p) => p.name.toLowerCase() === want);
    if (i < 0) return;
    e.preventDefault();
    if (a.dataset.sc) openScore(i, +a.dataset.sc); else open(i);
  });
  // inside the scorecard view: switch rounds, or jump to the full profile
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-scr]');
    if (t) {
      const v = body.querySelector('.scv');
      body.innerHTML = scoreViewHTML(+v.dataset.i, +t.dataset.scr);
      return;
    }
    const m = e.target.closest('[data-profile]');
    if (m) { open(+m.dataset.profile); prof.querySelector('.profile-card').scrollTop = 0; }
  });
  // ---------- Swipe down to dismiss (phones) ----------
  // When the card is scrolled to the top, dragging down moves the whole card
  // with your finger (instead of rubber-banding the photo and text inside it).
  // Let go far or fast enough and it slides away; otherwise it springs back.
  (function swipeToClose() {
    const sheet = prof.querySelector('.profile-card');
    const backdrop = prof.querySelector('.profile-backdrop');
    let y0 = 0, x0 = 0, t0 = 0, dy = 0, dragging = false, decided = false;
    const phone = () => window.matchMedia('(max-width: 760px)').matches;
    sheet.addEventListener('touchstart', (e) => {
      if (!phone() || e.touches.length !== 1) return;
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; t0 = Date.now();
      dy = 0; dragging = false; decided = false;
    }, { passive: true });
    sheet.addEventListener('touchmove', (e) => {
      if (!phone()) return;
      const d = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
      if (!decided) {
        if (Math.abs(d) < 6 && Math.abs(dx) < 6) return;
        decided = true;
        // only take over a downward drag that starts with the card at the top
        dragging = d > 0 && Math.abs(d) > Math.abs(dx) && sheet.scrollTop <= 0;
        if (dragging) { sheet.style.transition = 'none'; backdrop.style.transition = 'none'; }
      }
      if (!dragging) return;
      e.preventDefault();
      dy = Math.max(0, d);
      sheet.style.transform = `translate3d(0, ${dy}px, 0)`;
      backdrop.style.opacity = String(Math.max(0, 1 - dy / (sheet.offsetHeight * 0.9)));
    }, { passive: false });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      const v = dy / Math.max(1, Date.now() - t0);          // px per ms
      sheet.style.transition = ''; backdrop.style.transition = '';
      if (dy > Math.min(140, sheet.offsetHeight * 0.25) || (v > 0.6 && dy > 30)) {
        sheet.style.transform = ''; backdrop.style.opacity = '';
        close();                                            // slides on down from where your finger left it
      } else {
        sheet.style.transform = ''; backdrop.style.opacity = '';   // spring back up
      }
    };
    sheet.addEventListener('touchend', end);
    sheet.addEventListener('touchcancel', end);
  })();

  // scores refresh every 30s: keep an open scorecard current
  document.addEventListener('mgb:scores', () => {
    const v = !prof.hidden && body.querySelector('.scv');
    if (v) body.innerHTML = scoreViewHTML(+v.dataset.i, +v.dataset.r);
  });
  // players.html#ivan (from the score strip) opens that player's profile
  function openFromHash() {
    const want = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    const i = PLAYERS.findIndex((p) => p.name.toLowerCase() === want);
    if (i >= 0) open(i);
  }
  window.addEventListener('hashchange', openFromHash);
  if (location.hash) setTimeout(openFromHash, 150);
  if (grid) grid.addEventListener('keydown', (e) => {
    const c = e.target.closest('.player-card');
    if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(+c.dataset.i); }
  });
  prof.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !prof.hidden) close(); });

})();
