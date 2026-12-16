// Clubhouse pack intro: when the pack scrolls into view, it plays by itself.
// The pack rises in and spins, the top tears off left to right with every rarity
// color flashing, the six cans are dealt out, then they tuck away and a fresh
// sealed pack drops in, ready to tap. It replays if you scroll away and back.
(function () {
  const stage = document.querySelector('#clubhouse .pack-stage');
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const foil = stage.querySelector('.foil-pack');
  const top = foil.querySelector('.fp-top');
  const tear = foil.querySelector('.fp-tear');
  const burst = foil.querySelector('.fp-burst');
  const back = foil.querySelector('.fp-back');
  const cardsBox = document.getElementById('psCards');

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
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const out = (t) => 1 - Math.pow(1 - t, 3);
  const lerp = (a, b, t) => a + (b - a) * t;

  // every rarity color, cycled over time, so the light never spoils anything
  const RC = [[243, 237, 224], [58, 141, 255], [180, 92, 255], [255, 201, 58]];
  function cycle(p) {
    const x = (p * 30) % 4, i = Math.floor(x), f = x - i;
    const a = RC[i], b = RC[(i + 1) % 4];
    return `rgb(${a.map((v, k) => Math.round(lerp(v, b[k], f))).join(',')})`;
  }

  // the six cans in two rows of three, slightly fanned
  function layout(i) {
    const w = cards[0].offsetWidth || 118, h = w * 7.2 / 5;
    const col = i % 3, row = Math.floor(i / 3);
    return { x: (col - 1) * (w + 12), y: (row - .5) * (h + 14), r: (col - 1) * 4 };
  }

  function clear() {
    for (const el of [foil, top, tear, burst]) el.removeAttribute('style');
    foil.classList.remove('back');
    stage.style.removeProperty('--glow');
    cards.forEach((c) => { c.style.opacity = 0; });
  }

  function render(p) {
    // 1. rise in and spin twice
    const enter = out(seg(p, 0, .08));
    const spin = ease(seg(p, .06, .36)) * 720;
    const tilt = Math.sin(seg(p, .06, .36) * Math.PI) * 10;
    // 2. tear left to right, then the top flies off
    const t = seg(p, .38, .5);
    const off = ease(seg(p, .5, .58));
    // 3. opened pack sinks away while the cans are dealt
    const leave = ease(seg(p, .56, .64));
    // 4. cans tuck away and a fresh sealed pack drops in
    const gather = ease(seg(p, .86, .93));
    const fresh = out(seg(p, .9, 1));
    const reset = p >= .88;

    if (!reset) {
      foil.style.opacity = enter * (1 - leave);
      foil.style.transform =
        `translateY(${lerp(70, 0, enter) + leave * 80}px) scale(${lerp(.65, 1, enter) * lerp(1, .8, leave) * (1 + .06 * seg(p, .36, .4))}) ` +
        `rotateX(${tilt}deg) rotateY(${spin}deg)`;
      const a = ((spin % 360) + 360) % 360;
      foil.classList.toggle('back', a > 90 && a < 270);
      const tearing = t > 0;
      foil.style.setProperty('--rc', tearing ? cycle(p) : '#f5efe0');
      stage.style.setProperty('--rc', cycle(p));
      tear.style.opacity = tearing ? (1 - seg(p, .58, .64)) : 0;
      tear.style.width = `${t * 100}%`;
      top.style.transform = off > 0
        ? `translate(${off * 150}px, ${-5 - off * 180}px) rotate(${9 + off * 39}deg)`
        : `translateY(${-5 * t}px) rotate(${9 * t}deg)`;
      top.style.opacity = 1 - off;
      burst.style.opacity = clamp(off * 1.4) * (1 - leave * .6);
      burst.style.scale = String(.2 + off * 1.4);
      stage.style.setProperty('--glow', String(clamp(t * .6 + off) * (1 - seg(p, .7, .86))));
    } else {
      for (const el of [top, tear, burst]) el.removeAttribute('style');
      foil.classList.remove('back');
      foil.style.opacity = fresh;
      foil.style.transform = `translateY(${lerp(-50, 0, fresh)}px) scale(${lerp(.7, 1, fresh)})`;
      stage.style.setProperty('--glow', '0');
    }

    cards.forEach((c, i) => {
      const k = out(seg(p, .6 + i * .022, .7 + i * .022));
      const L = layout(i);
      const kk = k * (1 - gather);
      c.style.opacity = clamp(k * 3) * (1 - gather);
      c.style.transform = `translate(${L.x * kk}px, ${lerp(-40, L.y, kk)}px) rotate(${L.r * kk}deg) scale(${lerp(.35, 1, kk)})`;
    });

    if (p >= 1) clear();
  }

  const DURATION = 6500;
  let start = null, raf = null, played = false;
  function frame(now) {
    if (start === null) start = now;
    const p = clamp((now - start) / DURATION);
    render(p);
    raf = p < 1 ? requestAnimationFrame(frame) : null;
  }
  new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting && e.intersectionRatio >= .6 && raf === null && !played) {
        played = true; start = null;
        raf = requestAnimationFrame(frame);
      } else if (!e.isIntersecting) {
        if (raf !== null) cancelAnimationFrame(raf);
        raf = null; played = false;   // out of view: it plays again next time
        render(0);
      }
    }
  }, { threshold: [0, .6] }).observe(stage);
  render(0);
})();
