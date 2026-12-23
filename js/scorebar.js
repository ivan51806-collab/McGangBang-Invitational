// Score strip across the top of every page (like the Masters site):
// the round on the left, then everyone's score to par for that round, best first.
// Tap the round badge to look at the other rounds. Scores are entered hole by hole
// on score.html; score to par and "thru" are worked out here from the scorecards.
// This file also holds the shared tournament data (field, rounds, hole pars).
(function () {
  const bar = document.getElementById('scorebar');
  const cfg = window.MGB_SUPABASE || { url: 'https://sdsfqgsnngnjuimmiigq.supabase.co', key: 'sb_publishable_bKg8dosI1et5vlFNwwmojg_DkW_0nr2' };

  const FIELD = [
    // rounds: keep in step with `rounds` in js/players.js (and score.html)
    { name: 'Ivan', photo: 'ivan.webp?v=2', rounds: [1, 2] },
    { name: 'Edward', photo: 'edward.webp', rounds: [1] },
    { name: 'Carlos', photo: 'carlos.webp', rounds: [1, 2, 3] },
    { name: 'Brandon', photo: 'brandon.webp', rounds: [1, 2, 3], wd: [3] },   // wd: withdrew mid-round (left after the front 9 at Hansen)
    { name: 'Anthony', photo: 'anthony.webp', rounds: [1, 3] },
    { name: 'Alan', photo: 'alan.webp', rounds: [1, 2, 3] },
  ];
  const ROUNDS = { 1: 'Scholl', 2: 'The Babe', 3: 'Hansen' };
  // shared with the Leaderboard page and the home preview
  window.MGB_FIELD = FIELD;
  // withdrew (WD) from that round: still shown, ranked below the players who finished, can't win it
  const isWD = (name, r) => { const p = FIELD.find((x) => x.name === name); return !!(p && p.wd && p.wd.includes(r)); };
  window.MGB_isWD = isWD;
  window.MGB_ROUND_INFO = {
    // pars: hole 1..18. null = scorecard not in yet (to-par can't be worked out until it is)
    1: { course: 'Scholl Canyon', short: 'Scholl', day: 'Monday, Dec 21', date: '2026-12-21', tee: '7:10 AM', par: 60,
         pars: [4, 3, 4, 3, 3, 3, 3, 3, 4, 4, 3, 3, 4, 3, 4, 3, 3, 3] },
    2: { course: 'The Zaharias “The Babe”', short: 'The Babe', day: 'Tuesday, Dec 22', date: '2026-12-22', tee: '7:20 AM', par: 71,
         pars: [4, 4, 4, 4, 4, 5, 3, 4, 4, 4, 5, 4, 3, 3, 4, 4, 3, 5] },
    3: { course: 'Hansen Dam', short: 'Hansen', day: 'Wednesday, Dec 23', date: '2026-12-23', tee: '10:40 AM', par: 72,
         pars: [4, 5, 4, 3, 4, 5, 3, 4, 4, 4, 4, 5, 4, 5, 3, 4, 3, 4] },
  };
  const INFO = window.MGB_ROUND_INFO;

  // holes: [{player, round, hole, strokes}] -> [{player, round, to_par, thru, strokes, card}]
  function summarize(holes) {
    const by = {};
    for (const h of holes) {
      const k = `${h.player}|${h.round}`;
      (by[k] = by[k] || { player: h.player, round: h.round, card: Array(18).fill(null) }).card[h.hole - 1] = h.strokes;
    }
    return Object.values(by).map((s) => {
      const pars = INFO[s.round].pars;
      const played = s.card.map((v, i) => (v == null ? null : i)).filter((i) => i != null);
      s.thru = played.length;
      s.strokes = played.reduce((a, i) => a + s.card[i], 0);
      s.to_par = pars ? played.reduce((a, i) => a + s.card[i] - pars[i], 0) : null;
      return s;
    }).filter((s) => s.thru > 0);
  }
  window.MGB_summarize = summarize;

  // Round of the day in Los Angeles: Mon Dec 21 = R1, Tue = R2, Wed on = R3
  function todaysRound() {
    const d = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' }); // YYYY-MM-DD
    if (d >= '2026-12-23') return 3;
    if (d >= '2026-12-22') return 2;
    return 1;
  }
  window.MGB_todaysRound = todaysRound;
  let round = todaysRound();
  let scores = [];

  const fmt = (v) => (v === 0 ? 'E' : v > 0 ? `+${v}` : String(v));
  const cls = (v) => (v == null ? 'none' : v < 0 ? 'under' : v > 0 ? 'over' : 'even');

  function render() {
    if (!bar) return;
    const mine = Object.fromEntries(scores.filter((s) => s.round === round).map((s) => [s.player, s.to_par]));
    const rows = FIELD.map((p, i) => ({ ...p, i, v: mine[p.name] ?? null, wdr: isWD(p.name, round) }))
      .filter((p) => p.rounds.includes(round) || p.v != null)
      .sort((a, b) => a.wdr - b.wdr || (a.v == null) - (b.v == null) || (a.v ?? 0) - (b.v ?? 0) || a.i - b.i);
    const pos = (r) => {
      if (r.wdr) return 'WD ';
      if (r.v == null) return '';
      const live = rows.filter((x) => !x.wdr && x.v != null);
      const better = live.filter((x) => x.v < r.v).length;
      const tied = live.filter((x) => x.v === r.v).length > 1;
      return `${tied ? 'T' : ''}${better + 1}. `;
    };
    bar.innerHTML = `
      <button class="sb-round" type="button" aria-label="Round ${round}. Tap for the next round">
        <span class="sb-r">R${round}</span><small>${ROUNDS[round]}</small>
      </button>
      <div class="sb-list">
        ${rows.map((r) => `
          <a class="sb-p" href="players.html#${r.name.toLowerCase()}" data-sc="${round}">
            <span class="sb-pic"><img src="images/players/${r.photo}" alt="" loading="lazy"><b class="sb-score ${cls(r.v)}${r.wdr ? ' wd' : ''}">${r.v == null ? '–' : fmt(r.v)}</b></span>
            <span class="sb-name">${pos(r)}${r.name.toUpperCase()}</span>
          </a>`).join('')}
      </div>`;
  }

  if (bar) bar.addEventListener('click', (e) => {
    if (!e.target.closest('.sb-round')) return;
    round = round % 3 + 1;
    render();
  });

  async function load() {
    try {
      const r = await fetch(`${cfg.url}/rest/v1/rpc/get_holes`, {
        method: 'POST', headers: { apikey: cfg.key, 'Content-Type': 'application/json' }, body: '{}',
      });
      if (r.ok) {
        window.MGB_holes = await r.json();
        scores = summarize(window.MGB_holes); render();
        window.MGB_scores = scores;
        document.dispatchEvent(new CustomEvent('mgb:scores', { detail: scores }));
      }
    } catch (e) { /* offline: keep what we have */ }
  }
  render();
  load();
  setInterval(() => { if (!document.hidden) load(); }, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
  window.MGB_reloadScores = load;
})();
