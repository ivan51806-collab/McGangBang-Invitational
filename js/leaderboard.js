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
    const mine = Object.fromEntries((scores || []).filter((s) => s.round === round).map((s) => [s.player, s]));
    const wdOf = (n) => !!(window.MGB_isWD && window.MGB_isWD(n, round));
    const rows = FIELD.map((p, i) => ({ ...p, i, v: mine[p.name] ? mine[p.name].to_par : null, thru: mine[p.name] ? mine[p.name].thru : 0, wdr: wdOf(p.name) }))
      .filter((p) => p.rounds.includes(round) || p.v != null)
      .sort((a, b) => a.wdr - b.wdr || (a.v == null) - (b.v == null) || (a.v ?? 0) - (b.v ?? 0) || a.i - b.i);
    const live = rows.filter((x) => !x.wdr && x.v != null);
    rows.forEach((r) => {
      if (r.wdr) { r.pos = 'WD'; r.lead = false; return; }
      if (r.v == null) { r.pos = '–'; return; }
      const better = live.filter((x) => x.v < r.v).length;
      const tied = live.filter((x) => x.v === r.v).length > 1;
      r.pos = `${tied ? 'T' : ''}${better + 1}`;
      r.lead = better === 0;
    });
    return rows;
  }
  // final once the day is over, or as soon as everyone in the field has all 18 holes in
  const finished = (round, rows) => today() > INFO[round].date ||
    (!!rows && rows.some((r) => !r.wdr) && rows.every((r) => r.wdr || r.thru === 18));
  const nick = (name) => ({ Ivan: 'MooFarm', Edward: 'Sus', Carlos: 'A7X712', Brandon: 'Bobber', Anthony: 'E', Alan: 'Naggi' })[name] || '';

  function infoHTML(round, rows) {
    const I = INFO[round], any = rows.some((r) => r.v != null), done = finished(round, rows) && any;
    return `<b>${I.course}</b><i class="dot"></i>${I.day}<i class="dot"></i>${any ? (done ? 'Final' : 'Live') : `Tees off ${I.tee}`}<i class="dot"></i>Par ${I.par}`;
  }
  function tableHTML(round, rows) {
    const I = INFO[round], done = finished(round, rows) && rows.some((r) => r.v != null);
    return `
        <div class="lbt-head"><span>Pos</span><span>Player</span><span>To Par</span><span>Thru</span></div>
        ${rows.map((r) => `
          <a class="lbt-row${done && r.lead ? ' champ' : ''}" href="players.html#${r.name.toLowerCase()}" data-sc="${round}">
            <span class="lbt-pos">${r.pos}</span>
            <span class="lbt-player">
              <img src="images/players/${r.photo}" alt="" loading="lazy">
              <span><b>${r.name.toUpperCase()}</b><small>“${nick(r.name)}”${done && r.lead ? ' · <em>Round ' + round + ' Champion</em>' : ''}${r.wdr ? ' · <em class="wd">Withdrew' + (r.thru ? ' after ' + r.thru : '') + '</em>' : ''}</small></span>
            </span>
            <span class="lbt-score ${cls(r.v)}${r.wdr ? ' wd' : ''}">${r.v == null ? '–' : fmt(r.v)}</span>
            <span class="lbt-total">${r.wdr ? (r.thru === 9 ? 'F9' : r.thru ? 'WD ' + r.thru : 'WD') : !r.thru ? '–' : r.thru === 18 ? 'F' : r.thru}</span>
          </a>`).join('')}`;
  }

  // ---------- Full page ----------
  const table = document.getElementById('lbTable');
  if (table) {
    const q = +new URLSearchParams(location.search).get('r');
    let round = [1, 2, 3].includes(q) ? q : window.MGB_todaysRound();
    let scores = window.MGB_scores || [];

    function render() {
      document.getElementById('lbTabs').innerHTML = [1, 2, 3].map((r) =>
        `<button type="button" role="tab" aria-selected="${r === round}" data-r="${r}" class="${r === round ? 'on' : ''}">
           Round ${r}<small>${INFO[r].short} · ${INFO[r].day.split(',')[0].slice(0, 3)}</small></button>`).join('');
      const rows = standings(round, scores);
      document.getElementById('lbInfo').innerHTML = infoHTML(round, rows);
      table.innerHTML = tableHTML(round, rows);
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

  // ---------- Home page: the same table, today's round only ----------
  const prev = document.getElementById('lbPreview');
  if (prev) {
    const draw = (scores) => {
      const round = window.MGB_todaysRound(), I = INFO[round];
      const rows = standings(round, scores);
      const any = rows.some((r) => r.v != null);
      document.getElementById('lbPreviewTitle').textContent = `Round ${round}: ${I.short}${any && finished(round, rows) ? ' (Final)' : ''}`;
      document.getElementById('lbPreviewInfo').innerHTML = infoHTML(round, rows);
      prev.innerHTML = tableHTML(round, rows);
    };
    document.addEventListener('mgb:scores', (e) => draw(e.detail));
    draw(window.MGB_scores || []);
  }
})();
