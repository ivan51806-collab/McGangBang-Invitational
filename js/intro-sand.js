// Sand bunker intro: a close-up of a ball sitting in a bunker. A club rips
// through, the ball is blasted away in a spray of sand, and the sand clears to
// show the McGangBang Invitational logo carved into the bunker.
(function () {
  const root = document.getElementById('sandIntro');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const cam = $('.si-cam'), sand = $('.si-sand'), loose = $('.si-loose'), ball = $('.si-ball');
  const club = $('.si-club'), flash = $('.si-flash'), glint = $('.si-glint'), lie = $('.si-lie');
  const cv = $('.si-spray'), ctx = cv.getContext('2d');
  const base = root.dataset.base || 'images/intro/';

  // pick the landscape or portrait sand, and find where the logo sits on screen
  const IMG = { d: { w: 1920, h: 1080, lx: 960, ly: 376, ls: 480 }, m: { w: 1000, h: 2100, lx: 500, ly: 760, ls: 580 } };
  let W, H, bx, by, bs;
  function layout() {
    W = root.clientWidth; H = root.clientHeight;
    const k = W / H < .8 ? 'm' : 'd', I = IMG[k];
    const sc = Math.max(W / I.w, H / I.h);                    // background-size: cover
    const ox = (W - I.w * sc) / 2, oy = (H - I.h * sc) / 2;
    bx = ox + I.lx * sc; by = oy + (I.ly + I.ls * .08) * sc;   // ball sits over the burger's middle
    bs = I.ls * sc * (k === 'm' ? .36 : .32);
    sand.style.backgroundImage = `url(${base}sand-engraved-${k}.jpg)`;
    loose.style.backgroundImage = `url(${base}sand-plain-${k}.jpg)`;
    root.style.setProperty('--bx', bx + 'px'); root.style.setProperty('--by', by + 'px'); root.style.setProperty('--bs', bs + 'px');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // sand spray
  const COLORS = ['#e8cfa2', '#d9bb87', '#cba970', '#f3dfb8', '#b8935b', '#e1c494'];
  let grains = [], dust = [];
  function blast() {
    grains = []; dust = [];
    const n = Math.round(Math.min(900, W * H / 900));
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - .35) * 2.1;      // mostly up, leaning away from the club
      const sp = (0.35 + Math.random() ** 1.6 * 1.7) * Math.max(W, H) * 1.25;
      grains.push({ x: bx + (Math.random() - .5) * bs * .9, y: by + (Math.random() - .2) * bs * .4,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: .8 + Math.random() ** 3 * 4.5,
        c: COLORS[i % COLORS.length], life: .9 + Math.random() * .9 });
    }
    for (let i = 0; i < 26; i++) {
      const a = -Math.PI / 2 + (Math.random() - .4) * 2.2, sp = Math.max(W, H) * (.08 + Math.random() * .3);
      dust.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: bs * (.4 + Math.random() * .8), life: .9 + Math.random() * .6 });
    }
  }
  let last = 0, age = 0;
  function tick(now) {
    const dt = Math.min(.033, (now - last) / 1000 || .016); last = now; age += dt;
    ctx.clearRect(0, 0, W, H);
    const g = Math.max(W, H) * 1.9;
    for (const d of dust) {
      d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= .96; d.vy = d.vy * .96 + g * .02 * dt; d.r += bs * .9 * dt;
      const a = Math.max(0, 1 - age / d.life) ** 2 * .16;
      if (a <= 0) continue;
      const gr = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
      gr.addColorStop(0, `rgba(226,200,150,${a})`); gr.addColorStop(1, 'rgba(226,200,150,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill();
    }
    let alive = 0;
    for (const p of grains) {
      if (age > p.life) continue;
      alive++;
      p.vy += g * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = Math.min(1, (p.life - age) * 2.5);
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.s, p.s * (1 + Math.min(2.5, Math.abs(p.vy) / 900)));  // streak a little when fast
    }
    ctx.globalAlpha = 1;
    if (alive || age < 2.2) requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H);
  }

  // blow the loose sand away from the ball outward
  function clear(start) {
    const max = Math.hypot(W, H) * 1.05;
    (function step(now) {
      const t = Math.min(1, (now - start) / 1100), e = 1 - Math.pow(1 - t, 3);
      loose.style.setProperty('--hole', (e * max) + 'px');
      if (t < 1) requestAnimationFrame(step); else loose.style.opacity = 0;
    })(start);
  }

  const T = { swing: 820, impact: 960, glint: 2050, done: 3350 };
  function play() {
    layout();
    setTimeout(() => club.classList.add('swing'), T.swing);
    setTimeout(() => {
      ball.classList.add('hit'); lie.style.opacity = 0;
      flash.classList.add('on'); cam.classList.add('shake');
      blast(); age = 0; last = performance.now(); requestAnimationFrame(tick);
      clear(performance.now());
    }, T.impact);
    setTimeout(() => glint.classList.add('on'), T.glint);
    setTimeout(() => {
      root.classList.add('done');
      document.dispatchEvent(new CustomEvent('sandintro:done'));
    }, root.dataset.hold === 'forever' ? 1e9 : T.done);
  }
  addEventListener('resize', layout);
  play();
})();
