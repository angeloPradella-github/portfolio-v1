import {
  AmbientLight, BoxGeometry, CanvasTexture, DirectionalLight, Group, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Raycaster,
  Scene, Shape, ShapeGeometry, SRGBColorSpace, TextureLoader, Vector2, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function displayGeometry(width: number, height: number, radius: number) {
  const left = -width / 2;
  const bottom = -height / 2;
  const right = -left;
  const top = -bottom;
  const shape = new Shape();
  shape.moveTo(left + radius, bottom);
  shape.lineTo(right - radius, bottom);
  shape.quadraticCurveTo(right, bottom, right, bottom + radius);
  shape.lineTo(right, top - radius);
  shape.quadraticCurveTo(right, top, right - radius, top);
  shape.lineTo(left + radius, top);
  shape.quadraticCurveTo(left, top, left, top - radius);
  shape.lineTo(left, bottom + radius);
  shape.quadraticCurveTo(left, bottom, left + radius, bottom);
  const geometry = new ShapeGeometry(shape, 8);
  const points = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < points.count; i++) uv.setXY(i, (points.getX(i) - left) / width, (points.getY(i) - bottom) / height);
  return geometry;
}

export async function mountDeviceScene(host: HTMLElement): Promise<(() => void) | undefined> {
  const desktop = host.dataset.desktop;
  const mobile = host.dataset.mobile;
  if (!desktop || !mobile) return;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const imageLoader = new TextureLoader();
  const textures = await Promise.allSettled([imageLoader.loadAsync(desktop), imageLoader.loadAsync(mobile)]);
  if (textures[0].status !== 'fulfilled' || textures[1].status !== 'fulfilled') {
    textures.forEach(texture => { if (texture.status === 'fulfilled') texture.value.dispose(); });
    renderer.dispose();
    return;
  }
  const desktopTexture = textures[0].value;
  const phoneTexture = textures[1].value;
  for (const texture of [desktopTexture, phoneTexture]) {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, .1, 35);
  camera.position.set(.13, .57, 8.75);
  camera.lookAt(0, -.05, 0);
  scene.add(new AmbientLight(0xe4eeff, 2.25));
  const light = new DirectionalLight(0xffffff, 3);
  light.position.set(-3, 5, 6);
  scene.add(light);

  const metal = new MeshStandardMaterial({ color: 0xb6c1d3, roughness: .34, metalness: .38 });
  const edge = new MeshStandardMaterial({ color: 0x262b34, roughness: .52 });
  const cameraInset = new MeshBasicMaterial({ color: 0x15191e });
  const laptop = new Group();
  const lid = new Group();
  lid.position.y = .3;
  lid.rotation.x = -.07;
  laptop.add(lid);
  const lidShell = new Mesh(new RoundedBoxGeometry(4.7, 3.15, .12, 3, .11), metal);
  const lidBezel = new Mesh(new RoundedBoxGeometry(4.61, 3.06, .08, 3, .09), edge);
  lidBezel.position.z = .04;
  const desktopDisplay = new Mesh(displayGeometry(4.43, 2.95, .045), new MeshBasicMaterial({ map: desktopTexture, toneMapped: false }));
  desktopDisplay.position.z = .085;
  lid.add(lidShell, lidBezel, desktopDisplay);
  const keyboardBase = new Mesh(new RoundedBoxGeometry(4.92, .09, 1.1, 3, .04), metal);
  keyboardBase.position.set(0, -1.255, .46);
  const keyboard = new Mesh(new BoxGeometry(3.77, .008, .46), edge);
  keyboard.position.set(0, -1.205, .35);
  const trackpad = new Mesh(new RoundedBoxGeometry(.92, .007, .30, 2, .003), new MeshStandardMaterial({ color: 0x9ca9bf, roughness: .6 }));
  trackpad.position.set(0, -1.209, .77);
  laptop.add(keyboardBase, keyboard, trackpad);

  const phone = new Group();
  const phoneShell = new Mesh(new RoundedBoxGeometry(1.46, 3.04, .135, 4, .11), metal);
  const phoneBezel = new Mesh(new RoundedBoxGeometry(1.408, 2.99, .09, 4, .105), edge);
  phoneBezel.position.z = .041;
  const phoneDisplay = new Mesh(displayGeometry(1.328, 2.875, .14), new MeshBasicMaterial({ map: phoneTexture, toneMapped: false }));
  phoneDisplay.position.z = .092;
  const phoneCamera = new Mesh(displayGeometry(.29, .065, .032), cameraInset);
  phoneCamera.position.set(0, 1.376, .098);
  phone.add(phoneShell, phoneBezel, phoneDisplay, phoneCamera);
  scene.add(laptop, phone);

  const shade = document.createElement('canvas');
  shade.width = shade.height = 128;
  const paint = shade.getContext('2d')!;
  const gradient = paint.createRadialGradient(64, 64, 4, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(24,43,82,.35)');
  gradient.addColorStop(1, 'rgba(24,43,82,0)');
  paint.fillStyle = gradient;
  paint.fillRect(0, 0, 128, 128);
  const shadowTexture = new CanvasTexture(shade);
  const shadow = new Mesh(new PlaneGeometry(7.6, 2.8), new MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(.1, -1.64, .57);
  scene.add(shadow);

  const ray = new Raycaster();
  const pointer = new Vector2();
  const signals = new AbortController();
  const displays = [desktopDisplay, phoneDisplay];
  let hovered = -1;
  let laptopFocus = 0;
  let phoneFocus = 0;
  let entrance = 1;
  let frame = 0;
  let time = performance.now();
  let visible = true;
  let disposed = false;

  function draw(now: number) {
    frame = 0;
    if (!visible || disposed) return;
    const dt = Math.min((now - time) / 1000, .05);
    time = now;
    const laptopGoal = Number(hovered === 0);
    const phoneGoal = Number(hovered === 1);
    laptopFocus = MathUtils.damp(laptopFocus, laptopGoal, 14, dt);
    phoneFocus = MathUtils.damp(phoneFocus, phoneGoal, 14, dt);
    entrance = MathUtils.damp(entrance, 0, 9.5, dt);
    laptop.position.set(-.65 - .1 * laptopFocus, -.07 - entrance * .15, laptopFocus * .5);
    laptop.rotation.set(.02, .10 - laptopFocus * .08, .015);
    phone.position.set(1.94 + laptopFocus * .39 - phoneFocus * .11, -.22 + phoneFocus * .11 - entrance * .27, .93 + phoneFocus * .46);
    phone.rotation.set(-.055 + phoneFocus * .035, -.14 + phoneFocus * .13, -.085 + phoneFocus * .048);
    renderer.render(scene, camera);
    if (entrance > .002 || Math.abs(laptopFocus - laptopGoal) > .002 || Math.abs(phoneFocus - phoneGoal) > .002) {
      frame = requestAnimationFrame(draw);
    }
  }

  function schedule() {
    if (!frame && visible && !disposed) {
      time = performance.now() - 16;
      frame = requestAnimationFrame(draw);
    }
  }

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(width, height, false);
    schedule();
  }

  function setHover(next: number) {
    if (hovered === next) return;
    hovered = next;
    host.dataset.deviceFocus = ['desktop', 'mobile'][hovered] || 'none';
    schedule();
  }

  const dimensions = new ResizeObserver(resize);
  const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); });
  function dispose() {
    if (disposed) return;
    disposed = true;
    signals.abort();
    dimensions.disconnect();
    viewport.disconnect();
    cancelAnimationFrame(frame);
    scene.traverse(object => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        object.material.dispose();
      }
    });
    [desktopTexture, phoneTexture, shadowTexture].forEach(texture => texture.dispose());
    renderer.dispose();
    canvas.remove();
    delete host.dataset.renderer;
    delete host.dataset.deviceFocus;
  }

  canvas.setAttribute('aria-hidden', 'true');
  canvas.addEventListener('webglcontextlost', dispose, { signal: signals.signal });
  host.addEventListener('pointermove', event => {
    const bounds = canvas.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, 1 - (event.clientY - bounds.top) / bounds.height * 2);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(displays, false)[0];
    setHover(hit ? displays.indexOf(hit.object as typeof desktopDisplay) : -1);
  }, { passive: true, signal: signals.signal });
  host.addEventListener('pointerleave', () => setHover(-1), { signal: signals.signal });
  host.append(canvas);
  dimensions.observe(host);
  viewport.observe(host);
  resize();
  requestAnimationFrame(() => { if (!disposed) host.dataset.renderer = 'webgl'; });
  return dispose;
}
