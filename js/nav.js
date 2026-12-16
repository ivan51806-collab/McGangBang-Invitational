// Header menu: hamburger + Courses sub-menu (mobile)
(function () {
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  if (!toggle || !nav) return;
  const mobile = () => window.matchMedia('(max-width: 860px)').matches;
  const drop = nav.querySelector('.nav-drop');

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    if (!open && drop) drop.classList.remove('open');   // always reopen collapsed
  });

  if (drop) {
    const head = drop.querySelector(':scope > a');
    head.addEventListener('click', (e) => {
      if (!mobile()) return;                // desktop: normal link + hover menu
      e.preventDefault();
      head.setAttribute('aria-expanded', drop.classList.toggle('open'));
    });
  }

  // Close the menu once a link is chosen (and when coming back via the back button)
  nav.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || a === drop?.querySelector(':scope > a') || a.classList.contains('soon')) return;
    nav.classList.remove('open'); drop?.classList.remove('open');
  });
  const closeMenu = () => { nav.classList.remove('open'); drop?.classList.remove('open'); toggle.setAttribute('aria-expanded', false); };
  window.mgbCloseMenu = closeMenu;
  // Tapping anywhere outside the header (a player card, the page…) closes the menu
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !e.target.closest('.header')) closeMenu();
  });
  window.addEventListener('pageshow', () => { nav.classList.remove('open'); drop?.classList.remove('open'); });
})();
