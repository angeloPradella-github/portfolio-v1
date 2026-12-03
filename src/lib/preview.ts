import { moveSegment } from './portfolio-motion';
import type { ProjectView } from './projects';

export function setupPreview(viewer: HTMLElement) {
  const stage = viewer.querySelector<HTMLElement>('[data-preview-stage]')!;
  const device = viewer.querySelector<HTMLElement>('[data-preview-device]')!;
  const frame = device.querySelector('iframe');
  const image = device.querySelector('img');
  const content = frame ?? image;
  if (!content) return;
  const full = viewer.querySelector<HTMLButtonElement>('[data-fullscreen]')!;
  const label = full.querySelector('span')!;
  const status = viewer.querySelector<HTMLElement>('[data-viewer-status]');
  const formats = Array.from(viewer.querySelectorAll<HTMLButtonElement>('[data-format]'));
  const track = viewer.querySelector<HTMLElement>('.viewer-switch');
  const pages = Array.from(viewer.querySelectorAll<HTMLButtonElement>('[data-view-page]'));
  const views: ProjectView[] = JSON.parse(viewer.dataset.views ?? '[]');
  const breakpoint = matchMedia('(max-width: 700px)');
  const overflow = document.createElement('dialog');
  const anchor = document.createComment('viewer');
  let format = breakpoint.matches ? 'mobile' : 'desktop';
  let page = 0;
  const initialAlt = image?.alt ?? '';

  function resize() {
    const expanded = document.fullscreenElement === viewer || overflow.open;
    const mobile = format === 'mobile';
    const pads = parseFloat(getComputedStyle(stage).paddingInlineStart) * 2;
    const availableWidth = Math.max(1, stage.clientWidth - pads);
    const availableHeight = Math.max(1, stage.clientHeight - pads);
    let width = mobile ? 390 : frame ? 1280 : 1440;
    let height = mobile ? 844 : frame ? 800 : 960;
    if (expanded && frame && !mobile) {
      width = Math.floor(availableWidth);
      height = Math.floor(availableHeight);
    }
    const scale = Math.min(expanded && image ? Infinity : 1, availableWidth / width, expanded ? availableHeight / height : Infinity);
    device.style.width = `${width * scale}px`;
    device.style.height = `${height * scale}px`;
    content!.style.width = `${width}px`;
    content!.style.height = `${height}px`;
    content!.style.transform = `scale(${scale})`;
  }

  function showImage() {
    if (!image) return;
    const view = views[page];
    const src = format === 'mobile' ? view?.mobile ?? viewer.dataset.mobile : view?.desktop ?? viewer.dataset.desktop;
    if (src && image.getAttribute('src') !== src) image.src = src;
    image.alt = view ? `${view.label} di ${viewer.dataset.projectName} su ${format === 'mobile' ? 'telefono' : 'desktop'}` : initialAlt;
  }

  function setFormat(next: string) {
    format = next;
    formats.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.format === format)));
    viewer.dataset.format = format;
    moveSegment(track, format === 'mobile' ? 1 : 0);
    showImage();
    resize();
  }

  function syncFullscreen() {
    const expanded = document.fullscreenElement === viewer || overflow.open;
    full.setAttribute('aria-pressed', String(expanded));
    label.textContent = expanded ? 'Esci da schermo intero' : 'Schermo intero';
    requestAnimationFrame(resize);
  }

  full.addEventListener('click', async () => {
    if (document.fullscreenElement === viewer) await document.exitFullscreen();
    else if (overflow.open) overflow.close();
    else {
      try { await viewer.requestFullscreen(); }
      catch {
        const dialog = overflow;
        dialog.className = 'preview-overlay';
        dialog.setAttribute('aria-label', viewer.getAttribute('aria-label') || 'Anteprima');
        document.body.append(dialog);
        viewer.before(anchor);
        // moveBefore preserves the state of the embedded page where supported.
        if ('moveBefore' in dialog) (dialog as HTMLElement & { moveBefore(node: Node, child: Node | null): void }).moveBefore(viewer, null);
        else dialog.append(viewer);
        dialog.showModal();
        full.focus();
      }
    }
    syncFullscreen();
  });
  overflow.addEventListener('close', () => {
    const parent = anchor.parentElement;
    if (parent && 'moveBefore' in parent) (parent as HTMLElement & { moveBefore(node: Node, child: Node | null): void }).moveBefore(viewer, anchor);
    else anchor.before(viewer);
    anchor.remove();
    overflow.remove();
    full.focus();
    syncFullscreen();
  });
  document.addEventListener('fullscreenchange', syncFullscreen);
  viewer.querySelector<HTMLElement>('[data-tools]')!.hidden = false;
  const pageControls = viewer.querySelector<HTMLElement>('[data-viewer-pages]');
  if (pageControls) pageControls.hidden = false;
  formats.forEach(button => button.addEventListener('click', () => setFormat(button.dataset.format || 'desktop')));
  pages.forEach((button, index) => button.addEventListener('click', () => {
    page = index;
    pages.forEach((choice, current) => choice.setAttribute('aria-pressed', String(current === index)));
    if (status) status.textContent = views[index].note;
    showImage();
  }));
  setFormat(format);
  new ResizeObserver(resize).observe(stage);
}
