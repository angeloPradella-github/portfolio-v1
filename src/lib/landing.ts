const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function setupLanding() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  setupFilm(reduced);
  setupScrollDetail(reduced);
  setupTask(reduced);
}

function setupFilm(reduced: MediaQueryList) {
  const film = document.querySelector<HTMLElement>('[data-landing-film]');
  const video = film?.querySelector('video');
  const control = film?.querySelector<HTMLButtonElement>('[data-film-control]');
  if (!film || !video || !control) return;

  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  let visible = false;
  let manual: boolean | undefined;
  let unavailable = false;

  function sync() {
    const autoplay = !reduced.matches && !connection?.saveData;
    if (!unavailable && !document.hidden && visible && (manual ?? autoplay)) {
      void video!.play().catch(() => {});
    } else {
      video!.pause();
    }
  }

  function label() {
    control!.textContent = video!.paused ? 'Riproduci' : 'Pausa';
  }

  control.hidden = false;
  label();
  control.addEventListener('click', () => {
    manual = video.paused;
    if (manual) void video.play().catch(() => {});
    else video.pause();
  });
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  video.addEventListener('ended', () => {
    manual = false;
    label();
  });
  video.addEventListener('error', () => {
    unavailable = true;
    control.hidden = true;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .45;
    sync();
  }, { threshold: .45 }).observe(film);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
}

function setupScrollDetail(reduced: MediaQueryList) {
  const film = document.querySelector<HTMLElement>('[data-landing-film]');
  const reading = document.querySelector<HTMLElement>('[data-reading-progress]');
  const words = Array.from(reading?.querySelectorAll<HTMLElement>('[data-reading-word]') ?? []);
  let frame = 0;
  let previous = -1;

  function update() {
    frame = 0;
    if (reduced.matches) return;

    const screenHeight = innerHeight;
    if (film) {
      const { top, height } = film.getBoundingClientRect();
      const progress = clamp((screenHeight - top) / (screenHeight + height));
      film.style.setProperty('--film-travel', `${(progress * 28 - 14).toFixed(2)}px`);
    }
    if (reading && words.length) {
      const { top } = reading.getBoundingClientRect();
      const progress = clamp((screenHeight * .93 - top) / (screenHeight * .57));
      if (progress === previous) return;
      previous = progress;
      const position = progress * (words.length + 3);
      words.forEach((word, index) => {
        word.style.setProperty('--reading', `${Math.round(clamp((position - index) / 4) * 100)}%`);
      });
    }
  }

  function schedule() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(update);
  }

  function syncPreference() {
    if (reduced.matches) {
      film?.style.removeProperty('--film-travel');
      words.forEach(word => word.style.removeProperty('--reading'));
      previous = -1;
    } else schedule();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reduced.addEventListener('change', syncPreference);
  syncPreference();
}

function setupTask(reduced: MediaQueryList) {
  const card = document.querySelector<HTMLElement>('[data-ai-card]');
  const button = card?.querySelector<HTMLButtonElement>('[data-ai-toggle]');
  const manual = card?.querySelector<HTMLElement>('[data-ai-manual]');
  const assisted = card?.querySelector<HTMLElement>('[data-ai-assisted]');
  if (!card || !button || !manual || !assisted) return;
  let demonstration = 0;

  function select(enabled: boolean) {
    button!.setAttribute('aria-checked', String(enabled));
    manual!.hidden = enabled;
    assisted!.hidden = !enabled;
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || reduced.matches) return;
    observer.disconnect();
    demonstration = window.setTimeout(() => { if (!reduced.matches) select(true); }, 450);
  }, { threshold: .5 });

  function stopDemo() {
    window.clearTimeout(demonstration);
    observer.disconnect();
  }

  button.hidden = false;
  button.addEventListener('focusin', stopDemo);
  button.addEventListener('click', () => {
    stopDemo();
    select(button.getAttribute('aria-checked') !== 'true');
  });
  observer.observe(card);
}
