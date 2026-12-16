// Pack showcase: when the section scrolls into view, the whole sequence plays
// by itself: the pack spins, the top tears off left to right with every rarity
// color flashing, then the six cans are dealt out. It replays if you scroll
// away and come back.
(function () {
  const section = document.getElementById('packShow');
  if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const sticky = section.querySelector('.ps-sticky');
  const packEl = document.getElementById('psPack');
  const foil = packEl.querySelector('.foil-pack');
  const top = foil.querySelector('.fp-top');
  const tear = foil.querySelector('.fp-tear');
  const burst = foil.querySelector('.fp-burst');
  const back = foil.querySelector('.fp-back');
  const lines = [...section.querySelectorAll('.ps-line')].map((el) => ({ el, r: el.dataset.range.split(',').map(Number) }));
  const cardsBox = document.getElementById('psCards');
  const cta = document.getElementById('psCta');

  const IDS = ['paloma', 'tamarindo', 'pepino', 'jamaica', 'margarita', 'mangonada'];
  cardsBox.innerHTML = IDS.map((id) => window.MGB_cardHTML(id, '')).join('');
  const cards = [...cardsBox.children];

  // zig-zag edges on the back of the pack too
  const zig = (n, d) => {
    const t = [], b = [];
    for (let i = 0; i <= n * 2; i++) {
      const x = (i / (n * 2)) * 100, y = i % 2 ? d : 0;
      t.push(`${x}% ${y}px`); b.unshift(`${x}% calc(100% - ${y}px)`);
    }
    return `polygon(${t.concat(b).join(',')})`;
  };
  back.style.clipPath = zig(22, 5);

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));          // 0..1 within [a,b]
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const out = (t) => 1 - Math.pow(1 - t, 3);
  const lerp = (a, b, t) => a + (b - a) * t;

  // every rarity color, cycled by scroll position, so the light never spoils the pull
  const RC = [[243, 237, 224], [58, 141, 255], [180, 92, 255], [255, 201, 58]];
  function cycle(p) {
    const x = (p * 40) % 4, i = Math.floor(x), f = x - i;
    const a = RC[i], b = RC[(i + 1) % 4];
    return `rgb(${a.map((v, k) => Math.round(lerp(v, b[k], f))).join(',')})`;
  }

  function layout(i) {
    const w = innerWidth;
    if (w < 700) {                                     // phones: 3 x 2 grid
      const col = i % 3, row = Math.floor(i / 3);
      const cw = 104, ch = cw * 7.2 / 5;
      return { x: (col - 1) * (cw + 10), y: (row - .5) * (ch + 12), r: 0 };
    }
    const k = i - 2.5;                                 // desktop: a fanned hand of cards
    const gap = Math.min(185, (w - 80) / 6);
    return { x: k * gap, y: k * k * 9 - 10, r: k * 5 };
  }

  function render(p) {

    // copy lines fade up in, then fade up out
    for (const { el, r } of lines) {
      const fin = seg(p, r[0], r[0] + .04), fout = seg(p, r[1] - .04, r[1]);
      const o = fin * (1 - fout);
      el.style.opacity = o;
      el.style.transform = `translateY(${(1 - fin) * 24 - fout * 24}px)`;
    }

    // pack: enter, two full spins, settle
    const enter = out(seg(p, 0, .1));
    const spin = ease(seg(p, .08, .46)) * 720;
    const tilt = Math.sin(seg(p, .08, .46) * Math.PI) * 10;
    const leave = ease(seg(p, .7, .78));
    packEl.style.opacity = enter * (1 - leave);
    packEl.style.transform =
      `translateY(${lerp(80, 0, enter) + leave * 140}px) scale(${lerp(.65, 1, enter) * lerp(1, .8, leave) * (1 + .08 * seg(p, .46, .5))}) ` +
      `rotateX(${tilt}deg) rotateY(${spin}deg)`;
    const a = ((spin % 360) + 360) % 360;
    packEl.classList.toggle('back', a > 90 && a < 270);

    // tear: the glowing seam runs left to right and the top peels up from the left
    const t = seg(p, .5, .64);
    const off = ease(seg(p, .64, .72));
    const tearing = t > 0;
    foil.style.setProperty('--rc', tearing ? cycle(p) : '#f5efe0');
    tear.style.opacity = tearing ? (1 - seg(p, .7, .76)) : 0;
    tear.style.width = `${t * 100}%`;
    top.style.transform = off > 0
      ? `translate(${off * 170}px, ${-5 - off * 205}px) rotate(${9 + off * 39}deg)`
      : `translateY(${-5 * t}px) rotate(${9 * t}deg)`;
    top.style.opacity = 1 - off;
    burst.style.opacity = clamp(off * 1.4) * (1 - leave * .6);
    burst.style.scale = String(.2 + off * 1.4);
    section.style.setProperty('--glow', String(clamp(t * .5 + off * .8) * (1 - seg(p, .86, .95))));
    sticky.style.setProperty('--rc', cycle(p));

    // deal the cans: each one flies out of the pack to its spot
    cards.forEach((c, i) => {
      const k = out(seg(p, .72 + i * .025, .82 + i * .025));
      const L = layout(i);
      c.style.opacity = clamp(k * 3);
      c.style.transform = `translate(${L.x * k}px, ${lerp(-60, L.y, k)}px) rotate(${L.r * k}deg) scale(${lerp(.35, 1, k)})`;
    });

    cta.classList.toggle('show', p > .9);
  }
  // play the timeline once each time the section comes into view
  const DURATION = 6000;
  let start = null, raf = null;
  function frame(now) {
    if (start === null) start = now;
    const p = clamp((now - start) / DURATION);
    render(p);
    raf = p < 1 ? requestAnimationFrame(frame) : null;
  }
  new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting && e.intersectionRatio >= .45 && raf === null && start === null) {
        raf = requestAnimationFrame(frame);
      } else if (!e.isIntersecting) {
        if (raf !== null) cancelAnimationFrame(raf);
        raf = null; start = null;   // fully out of view: reset so it plays again next time
        render(0);
      }
    }
  }, { threshold: [0, .45] }).observe(section);
  addEventListener('resize', () => { if (start !== null && raf === null) render(1); });
  render(0);
})();
