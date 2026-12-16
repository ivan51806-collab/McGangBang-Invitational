// Course pages: course.html?c=scholl | babe | hansen
// Hole drawings go in images/holes/<slug>/<hole number>.webp (1.webp ... 18.webp).
// Until a drawing exists, its slot shows a placeholder.
// Fill in par/yards per hole when the scorecards are in (null shows a dash).
const COURSES = {
  scholl: {
    round: 1, day: 'Monday, Dec 21', tee: '7:10 AM',
    name: 'Scholl Canyon', nick: 'Golf Course',
    par: 60, mix: [[12, 'Par 3s'], [6, 'Par 4s']],
    about: [
      'The Invitational opens in the hills of Glendale at Scholl Canyon. At par 60, with twelve par 3s and six par 4s, this one is about irons and the short game more than the big stick.',
      'The first group goes off at 7:10 AM on Monday, which means Round 1 is where we find out who brought their swing and who left it at home.',
    ],
    holes: Array(18).fill(null),
  },
  babe: {
    round: 2, day: 'Tuesday, Dec 22', tee: '7:20 AM',
    name: 'The Zaharias', nick: '“The Babe”',
    par: 71, mix: [[4, 'Par 3s'], [11, 'Par 4s'], [3, 'Par 5s']],
    about: [
      'Round 2 moves to Industry Hills and the Zaharias course, known to everyone as “The Babe,” named for Babe Didrikson Zaharias. Par 71, with four par 3s, eleven par 4s and three par 5s.',
      'The first real full-length test of the week. Keep it in play, survive the par 4s, and make your move on the par 5s.',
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
  <div class="cf-mix"><dt>Hole Mix</dt><dd>${c.mix.map(([n, t]) => `<span><b>${n}</b> ${t}</span>`).join('')}</dd></div>`;

function holeCard(n) {
  const h = c.holes[n - 1] || {};
  const meta = [h.par ? `Par ${h.par}` : 'Par —', h.yards ? `${h.yards} yds` : null].filter(Boolean).join(' · ');
  return `
    <button class="hole" type="button" data-hole="${n}">
      <span class="hole-art">
        <img src="images/holes/${key}/${n}.webp" alt="Hole ${n} layout" loading="lazy"
             onerror="this.remove()" onload="this.parentNode.classList.add('has-img')">
        <span class="hole-ph"><b>${n}</b><small>Layout coming soon</small></span>
      </span>
      <span class="hole-info"><span class="hole-no">Hole ${n}</span><span class="hole-meta">${meta}</span></span>
    </button>`;
}
const nine = (label, from) => `
  <h3 class="nine-title">${label}</h3>
  <div class="holes-grid">${Array.from({ length: 9 }, (_, i) => holeCard(from + i)).join('')}</div>`;
document.getElementById('courseHoles').innerHTML = nine('Front Nine', 1) + nine('Back Nine', 10);

document.getElementById('courseOthers').innerHTML = ORDER.filter(k => k !== key).map(k => {
  const o = COURSES[k];
  return `<a href="course.html?c=${k}"><small>Round ${o.round} · ${o.day}</small><span>${o.name}</span></a>`;
}).join('');

// Tap a hole with a drawing to see it large.
const view = document.getElementById('holeView');
document.getElementById('courseHoles').addEventListener('click', e => {
  const btn = e.target.closest('.hole');
  if (!btn || !btn.querySelector('.has-img')) return;
  const n = btn.dataset.hole;
  document.getElementById('holeViewImg').src = `images/holes/${key}/${n}.webp`;
  document.getElementById('holeViewCap').textContent = `Hole ${n} · ${btn.querySelector('.hole-meta').textContent}`;
  view.hidden = false;
});
view.addEventListener('click', e => { if (e.target.closest('[data-close]')) view.hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') view.hidden = true; });

// Mobile menu
const toggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => nav.classList.toggle('open'));
