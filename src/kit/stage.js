// Renderer, light, camera and projected labels shared by the homepage and the Virtual Lab.
// Frames are drawn only when something changed, so an idle page costs nothing.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { setText } from '../lib/subscript.js';
import { whenTextureLoads } from './parts.js';

export const ease = (t) => t * t * (3 - 2 * t);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function createStage(host, { span = 34, fov = 26 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  const compact = matchMedia('(max-width: 760px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.75 : 2));
  // Reading the error log of every shader makes the browser wait for the graphics card.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false; // See draw().
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const generator = new THREE.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.62;
  generator.dispose();
  const camera = new THREE.PerspectiveCamera(fov, 1, 1, 600);
  // One warm key from the upper left like the lid artwork, one cool fill so shadows stay navy.
  const key = new THREE.DirectionalLight('#fffaf3', 2.1);
  key.position.set(-26, 52, 34);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(compact ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 5, far: 140 });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.05;
  key.shadow.radius = 5;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight('#cfe0ff', 0.55);
  fill.position.set(30, 18, 26);
  scene.add(fill);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(600, 600),
    new THREE.ShadowMaterial({ color: '#0b2c7d', opacity: 0.2 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const layer = document.createElement('div');
  layer.className = 'stage-labels';
  layer.setAttribute('aria-hidden', 'true');
  host.append(layer);
  let labels = [];
  const size = { width: 1, height: 1 };
  const updaters = new Set();
  let frame = 0;
  let last = 0;
  let visible = true;
  let dirty = true;
  let compiled; // undefined, false while the materials are prepared, then true
  let firstFrame;
  const ready = new Promise((resolve) => (firstFrame = resolve));

  const v = new THREE.Vector3();
  function place() {
    for (const label of labels) {
      const shown = label.when ? label.when() : true;
      if (shown !== label.shown) label.element.dataset.on = String((label.shown = shown));
      if (!shown) continue;
      const point = label.at();
      v.set(point[0], point[1], point[2]).project(camera);
      const x = ((v.x + 1) / 2) * size.width;
      const y = ((1 - v.y) / 2) * size.height;
      const [dx, dy] = label.offset || [0, -34];
      // Keep the whole label on screen, and draw the leader from wherever it ends up.
      label.width ||= label.element.offsetWidth; // Measured once: reading it on every frame forces a layout.
      const half = label.width / 2;
      const lx = clamp(x + dx, half + 6, size.width - half - 6);
      const ly = clamp(y + dy, 16, size.height - 16);
      label.element.style.transform = `translate(${lx}px, ${ly}px) translate(-50%, -50%)`;
      const length = Math.hypot(x - lx, y - ly);
      label.leader.style.width = length + 'px';
      label.leader.style.transform = `translate(${lx}px, ${ly}px) rotate(${Math.atan2(y - ly, x - lx)}rad)`;
    }
  }
  // Turning the camera does not move a shadow, so the shadow map is drawn again only when something in it moved.
  let cast = [];
  function shadowsMoved() {
    const now = key.position.toArray();
    scene.updateMatrixWorld();
    scene.traverseVisible((node) => {
      if (!node.isMesh || !node.castShadow) return;
      const { geometry, instanceMatrix, material, matrixWorld } = node;
      now.push(node.id, geometry.id, geometry.attributes.position.version, geometry.drawRange.count);
      now.push(instanceMatrix?.version, material.clippingPlanes?.[0]?.constant, ...matrixWorld.elements);
    });
    const moved = now.length !== cast.length || now.some((value, i) => value !== cast[i]);
    cast = now;
    return moved;
  }
  function draw() {
    renderer.shadowMap.needsUpdate = shadowsMoved();
    renderer.render(scene, camera);
    place();
  }
  function tick(now) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    let active = false;
    for (const update of updaters) if (update(dt, now)) active = true;
    if (compiled === false) return;
    if (!compiled) {
      compiled = false;
      // The graphics card prepares the materials in the background; the page stays free meanwhile.
      const start = () => {
        compiled = true;
        request();
      };
      renderer.compileAsync(scene, camera).then(start, start);
      return;
    }
    draw();
    firstFrame();
    dirty = false;
    if (active) request();
  }
  function request() {
    dirty = true;
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }
  const forgetWidths = () => labels.forEach((label) => (label.width = 0));
  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    size.width = width;
    size.height = height;
    forgetWidths();
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    stage.onResize?.(width, height);
    request();
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && dirty) request();
    else if (!visible && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      dirty = true;
    }
  });
  observer.observe(host);
  whenTextureLoads(request);
  document.fonts.ready.then(() => {
    forgetWidths();
    request();
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    cast = [];
    request();
  });
  const stage = {
    scene,
    camera,
    renderer,
    size,
    key,
    request,
    draw,
    /** Resolves after the first frame. */
    ready,
    /** Prepares the materials of an object that comes into view later, so that its first frame does not stall. */
    warm(object, planes = []) {
      renderer.clippingPlanes = planes; // Part of the shader, so they must be known now.
      renderer.compile(object, camera, scene);
      renderer.clippingPlanes = [];
    },
    onResize: null,
    /** Register a per-frame function. Return true while it still needs frames. */
    onFrame: (update) => {
      updaters.add(update);
      request();
      return () => updaters.delete(update);
    },
    setLabels(list) {
      layer.replaceChildren();
      labels = list.map((item) => {
        const leader = document.createElement('i');
        const element = document.createElement('span');
        setText(element, item.text);
        element.dataset.kind = item.kind || 'part';
        layer.append(leader, element);
        return { ...item, element, leader };
      });
      request();
    },
    start: () => {
      new ResizeObserver(resize).observe(host);
      resize();
    },
  };
  return stage;
}

/**
 * Point the camera so that a subject `w` × `h` cm around `at`, seen from `dir`, fills a region of the
 * canvas. Regions are fractions: centre cx, cy and size rw, rh. Works for any screen shape.
 */
export function frameView({ camera, size }, { dir, at, w, h }, { cx = 0.5, cy = 0.5, rw = 0.9, rh = 0.86 } = {}) {
  const half = Math.tan((camera.fov * Math.PI) / 360);
  const distance = Math.max(w / (2 * half * camera.aspect * rw), h / (2 * half * rh));
  camera.position.set(...dir).setLength(distance);
  camera.position.x += at[0];
  camera.position.y += at[1];
  camera.position.z += at[2];
  camera.lookAt(at[0], at[1], at[2]);
  camera.setViewOffset(
    size.width,
    size.height,
    (0.5 - cx) * size.width,
    (0.5 - cy) * size.height,
    size.width,
    size.height,
  );
}
const blend = (a, b, t) => a + (b - a) * t;
export const mixView = (a, b, t) => ({
  dir: a.dir.map((v, i) => blend(v, b.dir[i], t)),
  at: a.at.map((v, i) => blend(v, b.at[i], t)),
  w: blend(a.w, b.w, t),
  h: blend(a.h, b.h, t),
});
export const mixRegion = (a, b, t) => ({
  cx: blend(a.cx, b.cx, t),
  cy: blend(a.cy, b.cy, t),
  rw: blend(a.rw, b.rw, t),
  rh: blend(a.rh, b.rh, t),
});

/** Straight measurement line with end ticks, like the dimension lines in the handbook. */
export function dimension(a, b, tick = [0, 1, 0]) {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: '#14306a' });
  const from = new THREE.Vector3(...a);
  const to = new THREE.Vector3(...b);
  const line = (p, q) => {
    const direction = new THREE.Vector3().subVectors(q, p);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, direction.length(), 8), material);
    mesh.position.addVectors(p, q).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    group.add(mesh);
  };
  line(from, to);
  const t = new THREE.Vector3(...tick).multiplyScalar(0.5);
  for (const p of [from, to]) line(p.clone().sub(t), p.clone().add(t));
  return group;
}
