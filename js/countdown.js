// First tee: Monday, December 21, 2026 at 8:00 AM (viewer's local time).
// Change this one line if the tee time moves.
const FIRST_TEE = new Date(2026, 11, 21, 8, 0, 0);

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
function tick() {
  const diff = FIRST_TEE - new Date();

  if (diff <= 0) {
    clearInterval(timer);
    document.getElementById('countdownWrap').hidden = true;
    document.getElementById('liveBanner').hidden = false;
    launchConfetti();
    return;
  }

  const s = Math.floor(diff / 1000);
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

// Card pack tilts toward the cursor
const pack = document.getElementById('pack');
if (pack) {
  pack.addEventListener('mousemove', (e) => {
    const r = pack.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    pack.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 22}deg)`;
  });
  pack.addEventListener('mouseleave', () => { pack.style.transform = ''; });
}
