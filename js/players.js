// ---------------------------------------------------------------
// THE FIELD: edit the players here.
//   handicap: a number (e.g. 18.4), or null to show "TBD"
//   photo:    put the picture in images/players/ and give its file name,
//             or leave it null to show their initial instead
//   nickname: optional, shown in quotes under the name
//   bio:      the short description on their card
// ---------------------------------------------------------------
const PLAYERS = [
  { name: 'Ivan',    nickname: '', handicap: null, photo: null, hometown: '', bio: 'Scouting report coming soon.' },
  { name: 'Edward',  nickname: '', handicap: null, photo: null, hometown: '', bio: 'Scouting report coming soon.' },
  { name: 'Carlos',  nickname: '', handicap: null, photo: null, hometown: '', bio: 'Scouting report coming soon.' },
  { name: 'Brandon', nickname: '', handicap: null, photo: null, hometown: '', bio: 'Scouting report coming soon.' },
  { name: 'Anthony', last: 'Rios', nickname: 'E', handicap: 33.3, photo: 'anthony.webp', hometown: '', bio: 'Scouting report coming soon.' },
  { name: 'Alan',    nickname: '', handicap: null, photo: null, hometown: '', bio: 'Scouting report coming soon.' },
];

(function () {
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const grid = document.getElementById('playersGrid');

  grid.innerHTML = PLAYERS.map((p, i) => {
    const hcp = p.handicap === null || p.handicap === undefined || p.handicap === '' ? 'TBD'
      : (Number(p.handicap) < 0 ? '+' + Math.abs(p.handicap) : p.handicap);
    const photo = p.photo
      ? `<img src="images/players/${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">`
      : `<span class="pc-initial">${esc(p.name[0])}</span>`;
    return `
      <article class="player-card" style="--i:${i}">
        <div class="pc-photo">
          ${photo}
          <div class="pc-hcp"><span>HCP</span><b>${esc(hcp)}</b></div>
          <div class="pc-no">No. ${String(i + 1).padStart(2, '0')}</div>
        </div>
        <div class="pc-body">
          <h2 class="pc-name">${esc(p.name)}${p.last ? " " + esc(p.last) : ""}</h2>
          ${p.nickname ? `<p class="pc-nick">&ldquo;${esc(p.nickname)}&rdquo;</p>` : ''}
          ${p.hometown ? `<p class="pc-home">${esc(p.hometown)}</p>` : ''}
          <span class="pc-rule" aria-hidden="true"></span>
          <p class="pc-bio">${esc(p.bio)}</p>
        </div>
      </article>`;
  }).join('');

  // Mobile menu
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  toggle.addEventListener('click', () => nav.classList.toggle('open'));
})();
