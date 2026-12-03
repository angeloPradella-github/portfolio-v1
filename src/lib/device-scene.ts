import {
  Box3, CanvasTexture, DirectionalLight, Group, HemisphereLight, MathUtils, Mesh,
  MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster,
  Scene, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three';
import type { Object3D } from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function prepareDevice(source: Object3D, displayName: string, width: number, texture: Texture, facing: number) {
  source.position.set(0, 0, 0);
  source.rotation.set(0, facing, 0);
  source.updateMatrixWorld(true);
  const size = new Box3().setFromObject(source);
  const center = size.getCenter(new Vector3());
  const ratio = width / (size.max.x - size.min.x);
  source.scale.multiplyScalar(ratio);
  source.position.set(-center.x * ratio, -size.min.y * ratio, -center.z * ratio);
  const group = new Group();
  group.add(source);
  group.updateMatrixWorld(true);

  const screen = source.getObjectByName(displayName);
  if (!(screen instanceof Mesh)) throw new Error(`Display omesso dal modello: ${displayName}`);
  const positions = screen.geometry.getAttribute('position');
  const uv = screen.geometry.getAttribute('uv');
  const bounds = new Box3().setFromObject(screen, true);
  const point = new Vector3();
  for (let index = 0; index < positions.count; index++) {
    point.fromBufferAttribute(positions, index).applyMatrix4(screen.matrixWorld);
    uv.setXY(index, (point.x - bounds.min.x) / (bounds.max.x - bounds.min.x), (point.y - bounds.min.y) / (bounds.max.y - bounds.min.y));
  }
  uv.needsUpdate = true;
  screen.material = new MeshBasicMaterial({
    map: texture, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });
  return { group, screen, bounds: new Box3().setFromObject(group) };
}

export async function mountDeviceScene(host: HTMLElement): Promise<(() => void) | undefined> {
  const desktop = host.dataset.desktop;
  const mobile = host.dataset.mobile;
  if (!desktop || !mobile) return;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const decoder = new DRACOLoader().setDecoderPath('/assets/draco/').setDecoderConfig({ type: 'wasm' });
  const models = new GLTFLoader().setDRACOLoader(decoder);
  const images = new TextureLoader();
  const scene = new Scene();
  const textures = new Set<Texture>();
  const materials = new Set<Mesh['material']>();
  const geometries = new Set<Mesh['geometry']>();
  let observed = false;
  let disposed = false;
  let visible = true;
  let frame = 0;
  let time = performance.now();
  let hovered = -1;
  let focus = 0;
  let focusVelocity = 0;
  let entrance = 1;
  const signals = new AbortController();
  const dimensions = new ResizeObserver(resize);
  const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); });

  function dispose() {
    if (disposed) return;
    disposed = true;
    signals.abort();
    if (observed) { dimensions.disconnect(); viewport.disconnect(); }
    cancelAnimationFrame(frame);
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => (Array.isArray(material) ? material : [material]).forEach(item => item.dispose()));
    textures.forEach(texture => texture.dispose());
    decoder.dispose();
    renderer.dispose();
    canvas.remove();
    delete host.dataset.renderer;
    delete host.dataset.deviceFocus;
  }

  const resources = await Promise.allSettled([
    models.loadAsync('/assets/devices.glb'), images.loadAsync(desktop), images.loadAsync(mobile),
  ]);
  const [model, desktopImage, phoneImage] = resources;
  if (model.status === 'fulfilled') model.value.scene.traverse(cacheResources);
  [desktopImage, phoneImage].forEach(result => { if (result.status === 'fulfilled') textures.add(result.value); });
  if (model.status !== 'fulfilled' || desktopImage.status !== 'fulfilled' || phoneImage.status !== 'fulfilled') {
    dispose();
    return;
  }
  for (const texture of [desktopImage.value, phoneImage.value]) {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
  }

  const laptopModel = model.value.scene.getObjectByName('macbook');
  const phoneModel = model.value.scene.getObjectByName('iphone');
  if (!laptopModel || !phoneModel) { dispose(); return; }
  const lid = laptopModel.getObjectByName('Bevels_2');
  if (lid) lid.rotation.x = -1.75;
  const laptop = prepareDevice(laptopModel, 'Object_7', 4.65, desktopImage.value, 0);
  const phone = prepareDevice(phoneModel, 'xXDHkMplTIDAXLN', 1.33, phoneImage.value, Math.PI);
  scene.add(laptop.group, phone.group);

  const camera = new PerspectiveCamera(35, 1, 1.5, 25);
  camera.position.set(.03, 1.68, 9.95);
  camera.lookAt(0, .04, 0);
  const light = new DirectionalLight(0xf1f6ff, 2.8);
  light.position.set(-3, 5, 6);
  scene.add(light, new HemisphereLight(0xdce9ff, 0x647097, 1.9));
  const environment = new RoomEnvironment();
  const reflections = new PMREMGenerator(renderer);
  const lighting = reflections.fromScene(environment, .04);
  scene.environment = lighting.texture;
  scene.environmentIntensity = .78;
  environment.dispose();
  reflections.dispose();
  signals.signal.addEventListener('abort', () => lighting.dispose(), { once: true });

  const shade = document.createElement('canvas');
  shade.width = shade.height = 96;
  const paint = shade.getContext('2d')!;
  const gradient = paint.createRadialGradient(48, 48, 2, 48, 48, 48);
  gradient.addColorStop(0, 'rgba(0,10,26,.76)');
  gradient.addColorStop(1, 'rgba(0,10,26,0)');
  paint.fillStyle = gradient;
  paint.fillRect(0, 0, 96, 96);
  const shadow = new Mesh(new PlaneGeometry(8, 4), new MeshBasicMaterial({ map: new CanvasTexture(shade), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -1.32, .2);
  scene.add(shadow);
  scene.traverse(cacheResources);

  const ray = new Raycaster();
  const pointer = new Vector2();
  const displays = [laptop.screen, phone.screen];
  const laptopBounds = new Box3();
  const phoneBounds = new Box3();

  function cacheResources(object: unknown) {
    if (!(object instanceof Mesh)) return;
    geometries.add(object.geometry);
    materials.add(object.material);
    (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => {
      Object.values(material).forEach(value => { if (value instanceof Texture) textures.add(value); });
    });
  }

  function draw(now: number) {
    frame = 0;
    if (!visible || disposed) return;
    const dt = Math.min((now - time) / 1000, .05);
    time = now;
    const goal = hovered === -1 ? 0 : hovered === 0 ? -1 : 1;
    // One spring crosses the resting layout on a handoff, retaining velocity on interruption.
    const frequency = 15;
    const offset = focus - goal;
    const slope = focusVelocity + frequency * offset;
    const decay = Math.exp(-frequency * dt);
    focus = goal + (offset + slope * dt) * decay;
    focusVelocity = (focusVelocity - frequency * slope * dt) * decay;
    entrance = MathUtils.damp(entrance, 0, 9, dt);
    const laptopFocus = Math.max(0, -focus);
    const phoneFocus = Math.max(0, focus);
    const laptopCenter = MathUtils.smoothstep(laptopFocus, 0, 1);
    const phoneCenter = MathUtils.smoothstep(phoneFocus, .33, 1);
    const phoneAdvance = MathUtils.smoothstep(phoneFocus, 0, .86);
    const phoneRetreat = MathUtils.smoothstep(laptopFocus, .57, 1);
    const phoneDepth = MathUtils.smoothstep(laptopFocus, 0, .74);
    laptop.group.position.set(-.98 + laptopCenter * 1.04 - phoneAdvance * 1.15, -1.30 + entrance * .18 - laptopCenter * .25, laptopCenter * 4.68 - phoneAdvance * .92);
    laptop.group.rotation.set(.025 - laptopCenter * .025, .17 - laptopCenter * .15, .015 * (1 - laptopCenter));
    phone.group.position.set(2.93 - phoneRetreat * 1.48 - phoneCenter * 2.88, -1.30 + entrance * .32 + phoneAdvance * .58 - phoneRetreat * .20, .52 + phoneAdvance * 3.5 - phoneDepth * 1.14);
    phone.group.rotation.set(.045 * (1 - phoneCenter), -.21 + phoneCenter * .21, -.046 * (1 - phoneCenter));

    renderer.render(scene, camera);
    if (import.meta.env.DEV) {
      laptopBounds.copy(laptop.bounds).applyMatrix4(laptop.group.matrix);
      phoneBounds.copy(phone.bounds).applyMatrix4(phone.group.matrix);
      const space = phoneBounds.min.x - laptopBounds.max.x;
      const depth = Math.max(phoneBounds.min.z - laptopBounds.max.z, laptopBounds.min.z - phoneBounds.max.z);
      host.dataset.deviceGap = Math.max(space, depth).toFixed(3);
      host.dataset.deviceProgress = focus.toFixed(3);
    }
    if (entrance > .002 || Math.abs(focus - goal) > .002 || Math.abs(focusVelocity) > .02) {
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
    camera.zoom = MathUtils.clamp(camera.aspect / 1.34, 1, 1.18);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    schedule();
  }

  function setHover(next: number) {
    if (hovered === next) return;
    hovered = next;
    host.dataset.deviceFocus = ['desktop', 'mobile'][hovered] || 'none';
    schedule();
  }

  canvas.setAttribute('aria-hidden', 'true');
  canvas.addEventListener('webglcontextlost', dispose, { signal: signals.signal });
  host.addEventListener('pointermove', event => {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    if (hovered !== -1) {
      if (y < .07 || y > .94) setHover(-1);
      else if (hovered === 0 && x > .76 && y > .19 && y < .86) setHover(1);
      else if (hovered === 1 && x < .39 && y > .12 && y < .82) setHover(0);
      return;
    }
    pointer.set(x * 2 - 1, 1 - y * 2);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(displays, false)[0];
    setHover(hit ? displays.indexOf(hit.object as typeof laptop.screen) : -1);
  }, { passive: true, signal: signals.signal });
  host.addEventListener('pointerleave', () => setHover(-1), { signal: signals.signal });
  host.append(canvas);
  dimensions.observe(host);
  viewport.observe(host);
  observed = true;
  resize();
  requestAnimationFrame(() => { if (!disposed) host.dataset.renderer = 'webgl'; });
  return dispose;
}
