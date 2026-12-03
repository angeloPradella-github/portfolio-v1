export function moveSegment(track: HTMLElement | null, index: number) {
  if (!track) return;
  track.style.setProperty('--segment-index', String(index));
  track.dataset.segmentReady = '';
}

export function setupCaseSpotlight(spotlight: HTMLElement) {
  const controls = spotlight.querySelector<HTMLElement>('.case-controls');
  const info = spotlight.querySelector<HTMLElement>('[data-case-note]');
  if (!controls || !info) return;
  const buttons = Array.from(controls.querySelectorAll<HTMLButtonElement>('[data-case-button]'));
  const views = Array.from(spotlight.querySelectorAll<HTMLElement>('[data-case-view]'));
  const descriptions = Array.from(spotlight.querySelectorAll<HTMLElement>('[data-case-description]'));
  let selected = 0;
  let request = 0;
  const hover = matchMedia('(hover: hover) and (pointer: fine)');

  async function select(index: number) {
    const token = ++request;
    if (index === selected) return;
    const view = views[index];
    const images = Array.from(view.querySelectorAll('img'));
    await Promise.allSettled(images.map(image => image.decode()));
    if (request !== token) return;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    views.forEach((panel, i) => {
      panel.toggleAttribute('data-current', i === index);
      panel.setAttribute('aria-hidden', String(i !== index));
    });
    info!.textContent = descriptions[index].textContent;
    selected = index;
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => void select(index));
    button.addEventListener('pointerenter', () => { if (hover.matches) void select(index); });
  });
  controls.hidden = false;
}

export function setupArchive(archive: HTMLElement) {
  const links = Array.from(archive.querySelectorAll<HTMLAnchorElement>('[data-archive-link]'));
  const panels = Array.from(archive.querySelectorAll<HTMLElement>('[data-archive-panel]'));
  const track = archive.querySelector<HTMLElement>('.segments');

  function display(hash: string) {
    const current = panels.find(panel => `#${panel.id}` === hash) ?? panels[0];
    panels.forEach(panel => { panel.hidden = panel !== current; });
    moveSegment(track, panels.indexOf(current));
    links.forEach(link => {
      if (link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  links.forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState(null, '', link.hash);
    display(link.hash);
  }));
  window.addEventListener('hashchange', () => display(location.hash));
  window.addEventListener('popstate', () => display(location.hash));
  display(location.hash);
}
