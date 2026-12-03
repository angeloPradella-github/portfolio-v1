interface Player {
  mute(): void;
  playVideo(): void;
  destroy(): void;
}

interface YouTubeAPI {
  Player: new (frame: HTMLIFrameElement, settings: {
    events: {
      onReady(event: { target: Player }): void;
      onStateChange(event: { data: number }): void;
      onError(): void;
      onAutoplayBlocked(): void;
    };
  }) => Player;
}

const browser = window as Window & { YT?: YouTubeAPI; onYouTubeIframeAPIReady?: () => void };
let loading: Promise<YouTubeAPI> | undefined;

function playerAPI() {
  if (browser.YT?.Player) return Promise.resolve(browser.YT);
  loading ??= new Promise<YouTubeAPI>((resolve, reject) => {
    const script = document.createElement('script');
    browser.onYouTubeIframeAPIReady = () => resolve(browser.YT!);
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      script.remove();
      reject(new Error('YouTube non disponibile'));
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    loading = undefined;
    throw error;
  });
  return loading;
}

export function setupProjectVideo(preview: HTMLElement) {
  const layer = preview.querySelector<HTMLElement>('[data-preview-video]');
  if (!layer) return;
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let visible = false;
  let timer = 0;
  let request = 0;
  let player: Player | undefined;

  function reset() {
    request++;
    window.clearTimeout(timer);
    layer!.removeAttribute('data-playing');
    player?.destroy();
    player = undefined;
    layer!.replaceChildren();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .5;
    if (!visible) reset();
  }, { threshold: .5 });
  observer.observe(preview);
  motion.addEventListener('change', reset);
  preview.addEventListener('pointerleave', reset);
  preview.addEventListener('pointerenter', () => {
    if (!motion.matches || !visible || preview.clientWidth < 356) return;
    const current = ++request;
    timer = window.setTimeout(async () => {
      try {
        const api = await playerAPI();
        if (request !== current) return;
        const frame = document.createElement('iframe');
        const src = new URL(`https://www.youtube-nocookie.com/embed/${layer.dataset.previewVideo}`);
        src.search = new URLSearchParams({
          enablejsapi: '1', origin: window.location.origin, controls: '0',
          playsinline: '1', rel: '0', start: layer.dataset.start!, end: layer.dataset.end!,
        }).toString();
        frame.src = src.href;
        frame.allow = 'autoplay';
        frame.title = `Estratto video di ${layer.dataset.title}`;
        frame.tabIndex = -1;
        layer.append(frame);
        const resetCurrent = () => { if (request === current) reset(); };
        player = new api.Player(frame, {
          events: {
            onReady({ target }) { target.mute(); target.playVideo(); },
            onStateChange({ data }) {
              if (request !== current) return;
              if (data === 1) layer.dataset.playing = '';
              if (data === 0) resetCurrent();
            },
            onError: resetCurrent,
            onAutoplayBlocked: resetCurrent,
          },
        });
      } catch {
        if (request === current) reset();
      }
    }, 170);
  });
}
