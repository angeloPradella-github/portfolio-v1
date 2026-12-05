export function setupHeader() {
  const header = document.querySelector<HTMLElement>('.site-header');
  const button = header?.querySelector<HTMLButtonElement>('.menu-toggle');
  const menu = document.getElementById('menu-principale');
  if (!header || !button || !menu) return;

  const mobile = matchMedia('(max-width: 1023px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let lastScroll = Math.max(0, window.scrollY);
  let frame = 0;

  function setMenu(open: boolean) {
    button!.setAttribute('aria-expanded', String(open && mobile.matches));
    menu!.hidden = mobile.matches && !open;
  }

  function updateScroll() {
    frame = 0;
    const scroll = Math.max(0, window.scrollY);
    const movement = scroll - lastScroll;
    header!.classList.toggle('is-scrolled', scroll >= 20);
    if (mobile.matches || calm.matches || scroll < window.innerHeight || header!.contains(document.activeElement)) {
      header!.classList.remove('is-hidden');
    } else if (Math.abs(movement) >= 5) {
      header!.classList.toggle('is-hidden', movement > 0);
    } else {
      return;
    }
    lastScroll = scroll;
  }

  function syncBreakpoint() {
    button!.hidden = !mobile.matches;
    header!.classList.toggle('has-menu', mobile.matches);
    header!.classList.remove('is-hidden');
    setMenu(false);
    updateScroll();
  }

  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(updateScroll); }, { passive: true });
  mobile.addEventListener('change', syncBreakpoint);
  calm.addEventListener('change', updateScroll);
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  button.addEventListener('click', () => setMenu(button.getAttribute('aria-expanded') === 'false'));
  menu.addEventListener('click', event => { if ((event.target as Element).closest('a')) setMenu(false); });
  document.addEventListener('pointerdown', event => {
    if (mobile.matches && !header.contains(event.target as Node)) setMenu(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      button.focus();
    }
  });
  syncBreakpoint();
}

export function setupReveals() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-revealed');
      observer.unobserve(target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('[data-reveal]').forEach(element => {
    if (element.getBoundingClientRect().top > innerHeight + 24) {
      element.classList.add('can-reveal');
      observer.observe(element);
    }
  });
}
