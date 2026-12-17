// Easter egg (phones only): double-tap the burger mascot in the header.
// A runaway golf cart, driven by a raccoon (Jacob) with a mad scientist hanging
// off the back, chases the mascot off the right side of the screen. Then the
// mascot walks back in from the left side to his spot in the header.
(() => {
  const brand = document.querySelector('.header .brand');
  const logo = brand && brand.querySelector('.brand-logo');
  if (!brand || !logo) return;
  const phone = window.matchMedia('(max-width: 860px)');
  if (phone.matches) ['egg-cart.webp?v=3', 'egg-wheel1.webp?v=1', 'egg-wheel2.webp?v=1'].forEach((f) => { new Image().src = 'images/' + f; });   // ready before the first double-tap

  // ---------- The cart (faces right): artwork + its two wheels, which spin ----------
  const CART = `
    <img class="egg-cart-art" src="images/egg-cart.webp?v=3" alt="">
    <img class="egg-wheel" src="images/egg-wheel1.webp?v=1" alt="" style="left:10.83%;top:71.28%">
    <img class="egg-wheel" src="images/egg-wheel2.webp?v=1" alt="" style="left:73.27%;top:71.40%">`;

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
      <div class="egg-cart"><div class="egg-body">${CART}</div><i class="egg-dust"></i><i class="egg-dust"></i><i class="egg-dust"></i></div>`;
    document.body.appendChild(stage);
    const m = stage.querySelector('.egg-mascot');
    const cart = stage.querySelector('.egg-cart');
    const bang = stage.querySelector('.egg-bang');
    const honk = stage.querySelector('.egg-honk');

    Object.assign(m.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    logo.style.visibility = 'hidden';

    const cw = Math.min(190, W * 0.48), ch = cw * 406 / 600;
    Object.assign(cart.style, { width: cw + 'px', height: ch + 'px', left: '0px', top: (r.bottom - ch * 0.97) + 'px' });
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
      // Both move at a steady speed. The cart starts a beat later and gains on him,
      // but its front bumper is still a few px behind him when he leaves the screen,
      // so it never touches him.
      const Tm = 2200, D = 220, gap = 16;
      const v = ((r.left + dist - gap) - (-30)) / (Tm - D);    // cart speed, px per ms
      const flee = run(m, frames, { duration: Tm, easing: 'linear' });
      await wait(D);
      const chase = run(cart, [{ transform: `translateX(${-cw - 30}px)` }, { transform: `translateX(${W + 20}px)` }],
        { duration: (W + cw + 50) / v, easing: 'linear' });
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
