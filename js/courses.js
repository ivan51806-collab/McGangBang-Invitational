// Course pages: course.html?c=scholl | babe | hansen
// Hole drawings go in images/holes/<slug>/<hole number>.webp (1.webp ... 18.webp).
// Until a drawing exists, its slot shows a placeholder.
// Fill in each hole as { par, hcp, tees: { Blue: yards, Gray: yards }, notes } when the details are in.
// Tapping a card flips it to show those details.
const COURSES = {
  scholl: {
    round: 1, day: 'Monday, Dec 21', tee: '7:10 AM',
    name: 'Scholl Canyon', nick: 'Golf Course',
    par: 60, mix: [[12, 'Par 3s'], [6, 'Par 4s']],
    about: [
      'The Invitational opens in the hills of Glendale at Scholl Canyon. At par 60, with twelve par 3s and six par 4s, this one is about irons and the short game more than the big stick.',
      'The first group goes off at 7:10 AM on Monday, which means Round 1 is where we find out who brought their swing and who left it at home.',
    ],
    holes: [
      // [par, handicap, Blue yds, Gray yds]
      [4, 7, 259, 233], [3, 15, 103, 83], [4, 1, 324, 294], [3, 11, 122, 84], [3, 3, 167, 126],
      [3, 13, 127, 101], [3, 17, 83, 61], [3, 9, 140, 107], [4, 5, 262, 228],
      [4, 8, 253, 231], [3, 18, 89, 64], [3, 10, 145, 78], [4, 2, 289, 218], [3, 4, 108, 64],
      [4, 6, 252, 206], [3, 16, 87, 49], [3, 12, 125, 81], [3, 14, 104, 92],
    ].map(([par, hcp, blue, gray]) => ({ par, hcp, tees: { Blue: blue, Gray: gray } })),
  },
  babe: {
    round: 2, day: 'Tuesday, Dec 22', tee: '7:20 AM',
    name: 'The Zaharias', nick: '“The Babe”',
    par: 71, mix: [[4, 'Par 3s'], [11, 'Par 4s'], [3, 'Par 5s']],
    about: [
      'Round 2 is played on the Zaharias course at Industry Hills, “The Babe,” named for Babe Didrikson Zaharias, the all-around athlete the Associated Press once voted the greatest woman athlete of the first half of the 20th century.',
      'Designers William F. Bell and Casey O’Callaghan built it narrow and long across the hilltop resort. It plays 5,363 yards from the forward tees and 6,821 from the tips, with slope ratings from 126 to 138. Par 71: four par 3s, eleven par 4s and three par 5s. Keep it in play.',
    ],
    holes: Array(18).fill(null),
  },
  hansen: {
    round: 3, day: 'Wednesday, Dec 23', tee: '10:40 AM',
    name: 'Hansen Dam', nick: 'Golf Course',
    par: 72, mix: [[4, 'Par 3s'], [10, 'Par 4s'], [4, 'Par 5s']],
    about: [
      'The final round is played at Hansen Dam in the San Fernando Valley: a par 72 with four par 3s, ten par 4s and four par 5s.',
      'The only late tee time of the week, 10:40 AM, so nobody has an excuse. Eighteen holes to decide who leaves in the red jacket.',
    ],
    holes: Array(18).fill(null),
  },
};
const ORDER = ['scholl', 'babe', 'hansen'];

const slug = new URLSearchParams(location.search).get('c');
const c = COURSES[slug] ? COURSES[slug] : COURSES.scholl;
const key = COURSES[slug] ? slug : 'scholl';

document.title = `${c.name} | McGangBang Invitational`;
document.getElementById('courseRound').textContent = `Round ${c.round} · ${c.day} · ${c.tee}`;
document.getElementById('courseName').textContent = c.name;
document.getElementById('courseNick').textContent = c.nick;
document.getElementById('courseDesc').innerHTML = c.about.map(p => `<p>${p}</p>`).join('');
document.getElementById('courseFacts').innerHTML = `
  <div><dt>Par</dt><dd>${c.par}</dd></div>
  <div><dt>Holes</dt><dd>18</dd></div>
  <div><dt>Tee Time</dt><dd>${c.tee}</dd></div>
  ${c.holes.every(h => h && h.tees) ? Object.keys(c.holes[0].tees).map(t => `<div><dt>${t} Tees</dt><dd>${c.holes.reduce((a, h) => a + h.tees[t], 0).toLocaleString()} <small>yds</small></dd></div>`).join('') : ''}
  <div class="cf-mix"><dt>Hole Mix</dt><dd>${c.mix.map(([n, t]) => `<span><b>${n}</b> ${t}</span>`).join('')}</dd></div>`;

const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

function holeCard(n) {
  const h = c.holes[n - 1] || {};
  const par = h.par ? `Par ${h.par}` : 'Par —';
  const tees = h.tees ? Object.entries(h.tees) : [];
  const first = tees[0];
  const stats = h.par ? `
          <span class="hb-stats">
            ${h.hcp ? `<span><small>Handicap</small><b>${h.hcp}</b></span>` : ''}
            ${tees.map(([t, y]) => `<span class="tee-${t.toLowerCase()}"><small>${t}</small><b>${y}</b><em>yds</em></span>`).join('')}
          </span>` : '';
  return `
    <button class="hole" type="button" data-hole="${n}" aria-pressed="false" aria-label="Hole ${n}: show details">
      <span class="hole-inner">
        <span class="hole-front">
          <span class="hole-art">
            <img src="images/holes/${key}/${n}.webp?v=3" alt="" loading="lazy"
                 onerror="this.remove()" onload="this.parentNode.classList.add('has-img')">
            <span class="hole-ph"><b>${n}</b><small>Image coming soon</small></span>
          </span>
          <span class="hole-info"><span class="hole-no">Hole ${n}</span><span class="hole-meta">${[par, first ? `${first[1]} yds` : null].filter(Boolean).join(' · ')}</span></span>
        </span>
        <span class="hole-back">
          <span class="hb-title"><span>${ordinal(n)} Hole</span><i>|</i><span>${par}</span></span>
          <span class="hb-rule"></span>
          ${stats}
          ${h.notes ? `<span class="hb-notes">${h.notes}</span>` : (h.par ? '' : '<span class="hb-notes">Hole details coming soon.</span>')}
          <span class="hb-hint">Tap to flip back</span>
        </span>
      </span>
    </button>`;
}
function nineSum(from) {
  const hs = c.holes.slice(from - 1, from + 8);
  if (!hs.every(h => h && h.par)) return '';
  const par = hs.reduce((a, h) => a + h.par, 0);
  const yds = Object.keys(hs[0].tees || {}).map(t => `${t} ${hs.reduce((a, h) => a + h.tees[t], 0).toLocaleString()}`);
  return `<small>${from === 1 ? 'Out' : 'In'} · Par ${par}${yds.length ? ' · ' + yds.join(' / ') + ' yds' : ''}</small>`;
}
const nine = (label, from) => `
  <h3 class="nine-title">${label}${nineSum(from)}</h3>
  <div class="holes-grid">${Array.from({ length: 9 }, (_, i) => holeCard(from + i)).join('')}</div>`;
document.getElementById('courseHoles').innerHTML = nine('Front Nine', 1) + nine('Back Nine', 10);

// Tap a card to flip it and reveal the hole details; one open at a time.
document.getElementById('courseHoles').addEventListener('click', e => {
  const card = e.target.closest('.hole');
  if (!card) return;
  const open = !card.classList.contains('flipped');
  document.querySelectorAll('.hole.flipped').forEach(h => { h.classList.remove('flipped'); h.setAttribute('aria-pressed', 'false'); });
  card.classList.toggle('flipped', open);
  card.setAttribute('aria-pressed', String(open));
});

document.getElementById('courseOthers').innerHTML = ORDER.filter(k => k !== key).map(k => {
  const o = COURSES[k];
  return `<a href="course.html?c=${k}"><small>Round ${o.round} · ${o.day}</small><span>${o.name}</span></a>`;
}).join('');

document.querySelectorAll(`.nav-sub a[href="course.html?c=${key}"]`).forEach(a => a.classList.add('current'));

