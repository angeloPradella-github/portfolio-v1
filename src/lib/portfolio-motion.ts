export function moveSegment(track: HTMLElement | null, index: number) {
  if (!track) return;
  track.style.setProperty('--segment-index', String(index));
  track.dataset.segmentReady = '';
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
