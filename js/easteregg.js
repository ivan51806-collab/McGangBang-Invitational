// Easter egg (phones only): double-tap the burger mascot in the header.
// A runaway golf cart, driven by a raccoon (Jacob) with a mad scientist hanging
// off the back, chases the mascot off the right side of the screen. Then the
// mascot walks back in from the left side to his spot in the header.
(() => {
  const brand = document.querySelector('.header .brand');
  const logo = brand && brand.querySelector('.brand-logo');
  if (!brand || !logo) return;
  const phone = window.matchMedia('(max-width: 860px)');

  // ---------- The cart (faces right) ----------
  const CART = `
<svg viewBox="0 0 200 130" width="100%" height="100%" aria-hidden="true">
  <ellipse cx="104" cy="122" rx="86" ry="5" fill="rgba(0,0,0,.28)"/>
  <!-- Mad scientist riding the back step -->
  <g class="egg-sci">
    <path d="M37 50 L58 50 L62 94 L33 94 Z" fill="#fbfbf7" stroke="#cfcfc6" stroke-width="1.2"/>
    <path d="M47 50 L44 66 L47 70 L50 66 Z" fill="#9fc4e8"/>
    <line x1="57" y1="55" x2="74" y2="48" stroke="#fbfbf7" stroke-width="5" stroke-linecap="round"/>
    <circle cx="75" cy="48" r="2.6" fill="#f1c9a5"/>
    <line x1="39" y1="55" x2="27" y2="34" stroke="#fbfbf7" stroke-width="5" stroke-linecap="round"/>
    <g class="egg-flask">
      <path d="M22 19 L28 19 L28 24 L33 33 Q34 36 30 36 L20 36 Q16 36 17 33 L22 24 Z" fill="rgba(220,240,255,.85)" stroke="#7aa" stroke-width=".8"/>
      <path d="M19 30 L31 30 L33 33 Q34 36 30 36 L20 36 Q16 36 17 33 Z" fill="#7CFC00"/>
      <circle cx="25" cy="14" r="2" fill="#b6ff7a" opacity=".8"/><circle cx="29" cy="9" r="1.4" fill="#b6ff7a" opacity=".6"/>
    </g>
    <circle cx="49" cy="38" r="9.5" fill="#f1c9a5"/>
    <path class="egg-hair" d="M41 34 L28 26 L39 30 L30 18 L42 27 L40 13 L47 27 L52 15 L52 29 Q48 30 44 33 Z M40 40 L27 42 L39 37 Z" fill="#f4f4f4" stroke="#d8d8d8" stroke-width=".6"/>
    <rect x="44" y="33" width="15" height="6" rx="3" fill="#333"/>
    <circle cx="52" cy="36" r="3.2" fill="#9fe3ff" stroke="#333" stroke-width="1.4"/>
    <circle cx="57.5" cy="36" r="2.6" fill="#9fe3ff" stroke="#333" stroke-width="1.2"/>
    <ellipse cx="55" cy="43.5" rx="2" ry="2.4" fill="#5a1a14"/>
  </g>
  <!-- Canopy -->
  <line x1="42" y1="15" x2="42" y2="74" stroke="#d9d2c3" stroke-width="3.5"/>
  <line x1="150" y1="15" x2="166" y2="70" stroke="#d9d2c3" stroke-width="3.5"/>
  <rect x="30" y="8" width="134" height="9" rx="3" fill="#f5efe0"/>
  <rect x="30" y="14" width="134" height="3" fill="#B91825"/>
  <!-- Body -->
  <path d="M22 100 L22 78 Q22 72 28 72 L122 72 L130 60 L158 60 Q171 60 177 71 L186 87 Q189 100 178 100 Z" fill="#B91825"/>
  <path d="M130 60 L158 60 Q171 60 177 71 L180 76 L126 76 Z" fill="#d42433"/>
  <rect x="24" y="82" width="158" height="3.5" fill="#fff" opacity=".9"/>
  <rect x="25" y="73" width="31" height="8.6" rx="1.5" fill="#fff" stroke="#300609" stroke-width="1"/>
  <text x="40.5" y="79.8" text-anchor="middle" font-family="Oswald, Arial, sans-serif" font-weight="700" font-size="7.2" fill="#300609" letter-spacing=".6">JACOB</text>
  <circle cx="183" cy="80" r="3" fill="#ffe9a8"/>
  <!-- Seat -->
  <rect x="64" y="42" width="10" height="32" rx="3" fill="#300609"/>
  <rect x="62" y="66" width="50" height="8" rx="3" fill="#300609"/>
  <!-- Raccoon driver -->
  <g class="egg-coon">
    <g class="egg-tail">
      <ellipse cx="81" cy="70" rx="6" ry="4.6" fill="#55575e" transform="rotate(25 81 70)"/>
      <ellipse cx="74" cy="74.5" rx="5.6" ry="4.4" fill="#9a9ca3" transform="rotate(25 74 74.5)"/>
      <ellipse cx="67.5" cy="78" rx="5.2" ry="4.1" fill="#55575e" transform="rotate(20 67.5 78)"/>
      <ellipse cx="62" cy="80.5" rx="4.2" ry="3.4" fill="#2a2a2e" transform="rotate(15 62 80.5)"/>
    </g>
    <ellipse cx="93" cy="58" rx="14" ry="13" fill="#7d7f86"/>
    <ellipse cx="97" cy="61" rx="7" ry="8" fill="#b9bbc1"/>
    <line x1="99" y1="54" x2="117" y2="47" stroke="#7d7f86" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M94 26 L97 17 L102 25 Z" fill="#6c6e75"/><path d="M107 24 L112 16 L114 26 Z" fill="#6c6e75"/>
    <path d="M95.5 24.5 L97 20 L100 24.5 Z" fill="#f0c8c8"/>
    <circle cx="104" cy="36" r="12" fill="#8a8c93"/>
    <ellipse cx="111" cy="40" rx="8" ry="5.5" fill="#f2f2f2"/>
    <path d="M93 33 Q104 28 116 33 Q113 39 108 37 Q104 35 100 37 Q95 39 93 33 Z" fill="#232326"/>
    <circle cx="101" cy="34.5" r="2.3" fill="#fff"/><circle cx="101.6" cy="34.5" r="1.1" fill="#111"/>
    <circle cx="109.5" cy="34" r="2.3" fill="#fff"/><circle cx="110.1" cy="34" r="1.1" fill="#111"/>
    <circle cx="118" cy="39.5" r="2.2" fill="#111"/>
    <path d="M110 44 Q113 46 116 44" stroke="#111" stroke-width="1" fill="none"/>
  </g>
  <!-- Steering wheel -->
  <line x1="128" y1="64" x2="119" y2="49" stroke="#222" stroke-width="2.5"/>
  <ellipse cx="118" cy="48" rx="6.5" ry="2.6" transform="rotate(-58 118 48)" fill="none" stroke="#222" stroke-width="2.2"/>
  <!-- Wheels -->
  <g class="egg-wheel"><circle cx="50" cy="102" r="16" fill="#1b1b1b"/><circle cx="50" cy="102" r="7.5" fill="#c9c9c9"/>
    <path d="M50 94.5 V109.5 M42.5 102 H57.5" stroke="#777" stroke-width="2"/></g>
  <g class="egg-wheel"><circle cx="160" cy="102" r="16" fill="#1b1b1b"/><circle cx="160" cy="102" r="7.5" fill="#c9c9c9"/>
    <path d="M160 94.5 V109.5 M152.5 102 H167.5" stroke="#777" stroke-width="2"/></g>
</svg>`;

  // ---------- Double-tap detection (only on the mascot; one tap still goes Home) ----------
  brand.style.touchAction = 'manipulation';       // no double-tap zoom on the logo
  let lastTap = 0, navTimer = null, running = false;
  brand.addEventListener('click', (e) => {
    if (!phone.matches || !e.target.closest('.brand-logo')) return;
    e.preventDefault();
    const now = Date.now();
    if (now - lastTap < 380) { clearTimeout(navTimer); lastTap = 0; play(); return; }
    lastTap = now;
    clearTimeout(navTimer);
    navTimer = setTimeout(() => { if (!running) location.href = brand.href; }, 380);
  });

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const run = (el, frames, opts) => el.animate(frames, { fill: 'forwards', ...opts }).finished;

  async function play() {
    if (running) return;
    running = true;
    if (window.mgbCloseMenu) window.mgbCloseMenu();
    const r = logo.getBoundingClientRect();
    const W = window.innerWidth, H = window.innerHeight;

    const stage = document.createElement('div');
    stage.className = 'egg-stage';
    stage.innerHTML = `
      <div class="egg-bubble egg-honk">BEEP BEEP!</div>
      <div class="egg-bang">!</div>
      <img class="egg-mascot" src="${logo.currentSrc || logo.src}" alt="">
      <div class="egg-cart">${CART}<i class="egg-dust"></i><i class="egg-dust"></i><i class="egg-dust"></i></div>`;
    document.body.appendChild(stage);
    const m = stage.querySelector('.egg-mascot');
    const cart = stage.querySelector('.egg-cart');
    const bang = stage.querySelector('.egg-bang');
    const honk = stage.querySelector('.egg-honk');

    Object.assign(m.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    logo.style.visibility = 'hidden';

    const cw = Math.min(170, W * 0.42), ch = cw * 130 / 200;
    Object.assign(cart.style, { width: cw + 'px', height: ch + 'px', left: '0px', top: (r.bottom - ch * 0.94) + 'px' });
    cart.style.transform = `translateX(${-cw - 30}px)`;
    Object.assign(bang.style, { left: (r.left + r.width * 0.62) + 'px', top: (r.top - 26) + 'px' });
    Object.assign(honk.style, { left: '10px', top: (r.bottom + 10) + 'px' });

    try {
      // 1. A horn from off-screen left. The mascot jumps.
      run(honk, [{ opacity: 0, transform: 'scale(.4) rotate(-8deg)' }, { opacity: 1, transform: 'scale(1.1) rotate(-4deg)', offset: .3 },
        { opacity: 1, transform: 'scale(1) rotate(-4deg)', offset: .8 }, { opacity: 0, transform: 'scale(1) rotate(-4deg)' }], { duration: 1600 });
      await wait(380);
      run(bang, [{ opacity: 0, transform: 'translateY(8px) scale(.3)' }, { opacity: 1, transform: 'translateY(0) scale(1.2)', offset: .35 },
        { opacity: 1, transform: 'scale(1)', offset: .85 }, { opacity: 0, transform: 'scale(1)' }], { duration: 1300 });
      await run(m, [{ transform: 'none' }, { transform: 'translateY(-18px) rotate(-10deg)', offset: .35 },
        { transform: 'translateY(0) rotate(6deg)', offset: .7 }, { transform: 'translateY(0) rotate(-4deg)' }], { duration: 760, easing: 'ease-out' });

      // 2. The cart roars in and chases him off the right side.
      const hops = 8, dist = W - r.left + 30, frames = [];
      for (let i = 0; i <= hops; i++) {
        const f = i / hops;
        frames.push({ transform: `translate(${dist * f}px, ${i % 2 ? -14 : 0}px) rotate(${i % 2 ? 12 : 4}deg)`, offset: f });
      }
      const flee = run(m, frames, { duration: 2200, easing: 'cubic-bezier(.4,0,.8,.6)' });
      await wait(200);
      const chase = run(cart, [{ transform: `translateX(${-cw - 30}px)` }, { transform: `translateX(${W + 40}px)` }],
        { duration: 2800, easing: 'cubic-bezier(.3,.1,.7,.9)' });
      await Promise.all([flee, chase]);

      // 3. A beat, then he walks back in from the left side to his spot.
      await wait(900);
      const r2 = logo.getBoundingClientRect();                 // header may have moved if they scrolled
      m.getAnimations().forEach((a) => a.cancel());
      Object.assign(m.style, { left: r2.left + 'px', top: r2.top + 'px' });
      const x0 = -(r2.left + r2.width + 20), steps = 8, walk = [];
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        walk.push({ transform: `translate(${x0 * (1 - f)}px, ${i % 2 && i < steps ? -5 : 0}px) rotate(${i === steps ? 0 : i % 2 ? 4 : -4}deg)`, offset: f });
      }
      await run(m, walk, { duration: 2400, easing: 'cubic-bezier(.25,.6,.4,1)' });
      await run(m, [{ transform: 'none' }, { transform: 'translateY(-6px) scale(1.06)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    } catch (err) { /* animation cancelled: just clean up */ }

    logo.style.visibility = '';
    stage.remove();
    running = false;
  }
})();
