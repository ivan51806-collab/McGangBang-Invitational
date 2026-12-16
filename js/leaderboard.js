// Leaderboard page (leaderboard.html?r=1|2|3) and the live preview on the home page.
// One board per round: each course crowns its own champion.
// Data comes from js/scorebar.js (MGB_FIELD, MGB_ROUND_INFO, the 'mgb:scores' event).
(function () {
  const FIELD = window.MGB_FIELD, INFO = window.MGB_ROUND_INFO;
  if (!FIELD || !INFO) return;
  const fmt = (v) => (v === 0 ? 'E' : v > 0 ? `+${v}` : String(v));
  const cls = (v) => (v == null ? 'none' : v < 0 ? 'under' : v > 0 ? 'over' : 'even');
  const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });

  function standings(round, scores) {
    const mine = Object.fromEntries((scores || []).filter((s) => s.round === round).map((s) => [s.player, s.to_par]));
    const rows = FIELD.map((p, i) => ({ ...p, i, v: mine[p.name] ?? null }))
      .filter((p) => p.rounds.includes(round) || p.v != null)
      .sort((a, b) => (a.v == null) - (b.v == null) || (a.v ?? 0) - (b.v ?? 0) || a.i - b.i);
    rows.forEach((r) => {
      if (r.v == null) { r.pos = '–'; return; }
      const better = rows.filter((x) => x.v != null && x.v < r.v).length;
      const tied = rows.filter((x) => x.v === r.v).length > 1;
      r.pos = `${tied ? 'T' : ''}${better + 1}`;
      r.lead = better === 0;
    });
    return rows;
  }
  const finished = (round) => today() > INFO[round].date;
  const nick = (name) => ({ Ivan: 'MooFarm', Edward: 'Sus', Carlos: 'A7X712', Brandon: 'Bobber', Anthony: 'E', Alan: 'Naggi' })[name] || '';

  // ---------- Full page ----------
  const table = document.getElementById('lbTable');
  if (table) {
    const q = +new URLSearchParams(location.search).get('r');
    let round = [1, 2, 3].includes(q) ? q : window.MGB_todaysRound();
    let scores = window.MGB_scores || [];

    function render() {
      const I = INFO[round];
      document.getElementById('lbTabs').innerHTML = [1, 2, 3].map((r) =>
        `<button type="button" role="tab" aria-selected="${r === round}" data-r="${r}" class="${r === round ? 'on' : ''}">
           Round ${r}<small>${INFO[r].short} · ${INFO[r].day.split(',')[0].slice(0, 3)}</small></button>`).join('');
      const rows = standings(round, scores);
      const any = rows.some((r) => r.v != null);
      const done = finished(round) && any;
      document.getElementById('lbInfo').innerHTML =
        `<b>${I.course}</b><i class="dot"></i>${I.day}<i class="dot"></i>${any ? (done ? 'Final' : 'Live') : `Tees off ${I.tee}`}<i class="dot"></i>Par ${I.par}`;
      table.innerHTML = `
        <div class="lbt-head"><span>Pos</span><span>Player</span><span>To Par</span><span>Total</span></div>
        ${rows.map((r) => `
          <a class="lbt-row${done && r.lead ? ' champ' : ''}" href="players.html#${r.name.toLowerCase()}">
            <span class="lbt-pos">${r.pos}</span>
            <span class="lbt-player">
              <img src="images/players/${r.photo}" alt="" loading="lazy">
              <span><b>${r.name.toUpperCase()}</b><small>“${nick(r.name)}”${done && r.lead ? ' · <em>Round ' + round + ' Champion</em>' : ''}</small></span>
            </span>
            <span class="lbt-score ${cls(r.v)}">${r.v == null ? '–' : fmt(r.v)}</span>
            <span class="lbt-total">${r.v == null ? '–' : I.par + r.v}</span>
          </a>`).join('')}`;
    }
    document.getElementById('lbTabs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      round = +b.dataset.r;
      history.replaceState(null, '', `?r=${round}`);
      render();
    });
    document.addEventListener('mgb:scores', (e) => { scores = e.detail; render(); });
    render();
  }

  // ---------- Home page preview: today's round, live ----------
  const prev = document.getElementById('lbPreview');
  if (prev) {
    const draw = (scores) => {
      const round = window.MGB_todaysRound(), I = INFO[round];
      const rows = standings(round, scores);
      const any = rows.some((r) => r.v != null);
      document.getElementById('lbPreviewTitle').textContent = any
        ? `Round ${round} · ${I.short}${finished(round) ? ' · Final' : ''}`
        : `Round ${round} Tees Off ${I.day.split(',')[0]}`;
      prev.innerHTML = `
        <div class="lb-head"><span>Pos</span><span>Player</span><span>To Par</span><span>Total</span></div>
        ${rows.map((r) => `<a class="lb-row" href="players.html#${r.name.toLowerCase()}"><span>${r.pos}</span><span>${r.name}</span>
          <span class="${cls(r.v)}">${r.v == null ? '–' : fmt(r.v)}</span><span>${r.v == null ? '–' : I.par + r.v}</span></a>`).join('')}`;
    };
    document.addEventListener('mgb:scores', (e) => draw(e.detail));
    draw(window.MGB_scores || []);
  }
})();
