// Realistic foil tear for the beer-can packs.
// The seam is a ragged torn line (not a straight cut). As the tear runs left to
// right, only the torn part of the strip peels up, hinged at the tear point,
// while the rest stays sealed. The inside of the pack shows silver foil along
// the opening, little foil flecks spit off the tear, and when the tear reaches
// the end the strip is flicked off in an arc and falls away.
(function () {
  const M = 6;          // how far the ragged seam wanders above/below the seal line (px)
  const N = 26;         // points along the seam
  const TEETH = 22;     // crimped zig-zag teeth on the top and bottom seals
  const TD = 5;         // teeth depth (px)

  // one ragged seam shared by every pack, so the two halves always fit together
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const SEAM = Array.from({ length: N + 1 }, (_, i) => {
    const zig = (i % 2 ? 1 : -1) * (1.6 + rnd() * 2.2);
    return Math.max(-M + .8, Math.min(M - .8, zig + (rnd() - .5) * 2.4));
  });
  const seamAt = (x) => {                 // x in 0..1 -> offset in px
    const f = x * N, i = Math.min(N - 1, Math.floor(f)), k = f - i;
    return SEAM[i] + (SEAM[i + 1] - SEAM[i]) * k;
  };
  const pct = (x) => `${(x * 100).toFixed(3)}%`;

  // polygon for the slice [a,b] of the top strip (teeth on top, ragged seam at the bottom)
  function topPoly(a, b, seal) {
    const pts = [];
    for (let i = 0; i <= TEETH * 2; i++) {
      const x = i / (TEETH * 2);
      if (x > a && x < b) pts.push(`${pct(x)} ${i % 2 ? TD : 0}px`);
    }
    pts.unshift(`${pct(a)} 0px`); pts.push(`${pct(b)} 0px`);
    const seam = [`${pct(b)} ${(seal + seamAt(b)).toFixed(2)}px`];
    for (let i = N; i >= 0; i--) { const x = i / N; if (x < b && x > a) seam.push(`${pct(x)} ${(seal + SEAM[i]).toFixed(2)}px`); }
    seam.push(`${pct(a)} ${(seal + seamAt(a)).toFixed(2)}px`);
    return `polygon(${pts.concat(seam).join(',')})`;
  }
  // body: ragged seam on top, crimped teeth along the bottom
  function bodyPoly() {
    const top = SEAM.map((d, i) => `${pct(i / N)} ${(M + d).toFixed(2)}px`);
    const bot = [];
    for (let i = TEETH * 2; i >= 0; i--) bot.push(`${pct(i / (TEETH * 2))} calc(100% - ${i % 2 ? TD : 0}px)`);
    return `polygon(${top.concat(bot).join(',')})`;
  }

  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function make(foil) {
    const top = foil.querySelector('.fp-top');
    const body = foil.querySelector('.fp-body');
    const tear = foil.querySelector('.fp-tear');
    if (!top || !body || foil._tear) return foil._tear;

    const flap = top.cloneNode(true);       // the part that has already torn loose
    flap.classList.add('fp-flap');
    flap.setAttribute('aria-hidden', 'true');
    top.after(flap);
    const lip = document.createElement('span'); // silver inside of the pack, seen through the opening
    lip.className = 'fp-lip';
    body.prepend(lip);
    body.style.clipPath = bodyPoly();

    let lastFleck = 0;
    function fleck(x, seal) {
      const f = document.createElement('i');
      f.className = 'fp-fleck';
      f.style.left = `${x}px`; f.style.top = `${seal}px`;
      foil.appendChild(f);
      const dx = 10 + Math.random() * 30, up = 20 + Math.random() * 30, rot = (Math.random() - .5) * 720;
      const a = f.animate([
        { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * .6}px,${-up}px) rotate(${rot / 2}deg) scale(.9)`, opacity: 1, offset: .35 },
        { transform: `translate(${dx}px,${up * 1.4}px) rotate(${rot}deg) scale(.6)`, opacity: 0 },
      ], { duration: 650 + Math.random() * 300, easing: 'cubic-bezier(.3,.6,.5,1)' });
      a.onfinish = () => f.remove();
    }

    // t: how far the tear has run (0..1); fly: strip flicked off (0..1)
    function set(t, fly = 0) {
      const W = foil.offsetWidth, H = foil.offsetHeight, seal = H * .13;
      const c = Math.max(0, Math.min(1, t));
      if (fly > 0) {
        top.style.visibility = 'hidden';
        flap.style.display = '';
        flap.style.clipPath = topPoly(0, 1, seal);
        flap.style.transformOrigin = `100% ${seal}px`;
        const f = fly;
        flap.style.transform =
          `translate(${f * W * .7}px, ${-70 * f + 300 * f * f}px) rotate(${22 + f * 150}deg)`;
        flap.style.opacity = String(1 - Math.max(0, (f - .55) / .45));
      } else {
        top.style.visibility = c >= 1 ? 'hidden' : '';
        top.style.clipPath = topPoly(c, 1, seal);
        if (c <= 0) { flap.style.display = 'none'; }
        else {
          flap.style.display = '';
          flap.style.opacity = '1';
          flap.style.clipPath = topPoly(0, c, seal);
          // hinge at the tear point: the loose end curls up and back
          flap.style.transformOrigin = `${pct(c)} ${seal + seamAt(c)}px`;
          const lift = ease(Math.min(1, c * 1.15));
          flap.style.transform = `translateY(${-2 * lift}px) rotate(${22 * lift}deg)`;
        }
        if (c > 0 && c < 1 && c - lastFleck > .09) { lastFleck = c; fleck(c * W, seal); }
        if (c <= 0) lastFleck = 0;
      }
      lip.style.clipPath = `inset(0 ${((1 - c) * 100).toFixed(2)}% 0 0)`;
      lip.style.opacity = c > 0 ? '1' : '0';
      if (tear) {
        tear.style.width = `${c * 100}%`;
        tear.style.opacity = c > 0 ? String(1 - Math.min(1, fly * 1.6)) : '0';
      }
    }
    function reset() {
      lastFleck = 0;
      for (const el of [top, flap, lip]) el.removeAttribute('style');
      if (tear) tear.removeAttribute('style');
      foil.querySelectorAll('.fp-fleck').forEach((f) => f.remove());
      set(0, 0);
    }
    reset();
    return (foil._tear = { set, reset });
  }

  // time-based tween helper: fn(progress 0..1) every frame, resolves when done
  function tween(ms, fn) {
    return new Promise((done) => {
      let s = null;
      const step = (now) => {
        if (s === null) s = now;
        const p = Math.min(1, (now - s) / ms);
        fn(p);
        p < 1 ? requestAnimationFrame(step) : done();
      };
      requestAnimationFrame(step);
    });
  }

  document.querySelectorAll('.foil-pack').forEach(make);
  window.MGB_tear = make;
  window.MGB_tween = tween;
  window.MGB_tearEase = ease;
})();
