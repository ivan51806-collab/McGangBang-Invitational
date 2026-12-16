// One countdown per round, each to its tee time. The courses are in Los Angeles,
// so the times are fixed in Pacific time (PST, UTC-8 in December) and count down
// correctly from anywhere. When one tee time passes, the next round takes over.
// After the Round 3 tee time, the "Final Round Is Underway" banner shows instead.
const DAYS = [
  { label: 'Countdown to Round 1', target: 'Scholl Canyon &middot; <strong>Monday, Dec 21 &middot; 7:10 AM</strong>',   at: new Date('2026-12-21T07:10:00-08:00') },
  { label: 'Countdown to Round 2', target: 'The Zaharias &middot; <strong>Tuesday, Dec 22 &middot; 7:20 AM</strong>',   at: new Date('2026-12-22T07:20:00-08:00') },
  { label: 'Countdown to Round 3', target: 'Hansen Dam &middot; <strong>Wednesday, Dec 23 &middot; 10:40 AM</strong>', at: new Date('2026-12-23T10:40:00-08:00') },
];

const units = {
  days: document.querySelector('[data-unit="days"]'),
  hours: document.querySelector('[data-unit="hours"]'),
  minutes: document.querySelector('[data-unit="minutes"]'),
  seconds: document.querySelector('[data-unit="seconds"]'),
};

function setTiles(container, value, minDigits) {
  const digits = String(value).padStart(minDigits, '0').split('');

  // Add or remove tiles to match the number of digits.
  while (container.children.length < digits.length) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.innerHTML = '<div class="face"></div>';
    container.prepend(tile);
  }
  while (container.children.length > digits.length) container.firstChild.remove();

  digits.forEach((d, i) => {
    const tile = container.children[i];
    const face = tile.firstChild;
    if (face.textContent !== d) {
      const firstPaint = face.textContent === '';
      tile.classList.remove('flip');
      void tile.offsetWidth; // restart animation
      if (!firstPaint) tile.classList.add('flip');
      // Swap the digit at the midpoint of the flip.
      setTimeout(() => { face.textContent = d; }, firstPaint ? 0 : 250);
    }
  });
}

function launchConfetti() {
  const colors = ['#8e1b1f', '#c9a54c', '#f5efe0', '#b3262b'];
  for (let i = 0; i < 120; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = 2.5 + Math.random() * 2.5 + 's';
    c.style.animationDelay = Math.random() * 1.2 + 's';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6000);
  }
}

let timer;
let current = null;
function tick() {
  const now = new Date();
  const next = DAYS.find(d => d.at > now);

  if (!next) {
    clearInterval(timer);
    document.getElementById('countdownWrap').hidden = true;
    document.getElementById('liveBanner').hidden = false;
    if (current) launchConfetti();   // only celebrate if they watched it hit zero
    return;
  }

  if (next !== current) {
    if (current) launchConfetti();   // a day just started while the page was open
    current = next;
    document.getElementById('countdownLabel').textContent = next.label;
    document.getElementById('countdownTarget').innerHTML = next.target;
  }

  const s = Math.floor((next.at - now) / 1000);
  setTiles(units.days, Math.floor(s / 86400), 2);
  setTiles(units.hours, Math.floor((s % 86400) / 3600), 2);
  setTiles(units.minutes, Math.floor((s % 3600) / 60), 2);
  setTiles(units.seconds, s % 60, 2);
}

tick();
timer = setInterval(tick, 1000);

// Mobile menu
const toggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => nav.classList.toggle('open'));
