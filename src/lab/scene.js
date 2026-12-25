// 3D view of one experiment: orbit camera, view presets, labels and direct dragging of parts.
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { pending, THREE } from '../kit/parts.js';
import { restState, rigFactories } from '../kit/rigs.js';
import { createStage, frameView, reducedMotion, webglAvailable } from '../kit/stage.js';

export async function createLabScene(host, id, { initial, onGrip }) {
  if (!webglAvailable()) return null;
  const stage = createStage(host, { span: id === 'luc-huong-tam' ? 30 : 26 });
  const rig = rigFactories[id]();
  stage.scene.add(rig.group);
  rig.set({ ...restState[id], ...initial }, true);
  let shownStage = 99;
  stage.setLabels(
    rig.labels.map((label) => ({ ...label, when: () => shownStage >= label.stage && (!label.when || label.when()) })),
  );
  const { camera, renderer } = stage;
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, {
    enableDamping: !reducedMotion.matches,
    dampingFactor: 0.12,
    enablePan: false,
    maxPolarAngle: 1.54,
    rotateSpeed: 0.6,
    zoomSpeed: 2,
  });
  // The wheel zooms over the picture. One finger scrolls or turns; two fingers zoom.
  const touches = new Set();
  const track = (event) => {
    if (event.pointerType !== 'touch') return;
    if (event.type === 'pointerdown') touches.add(event.pointerId);
    else touches.delete(event.pointerId);
    controls.enableZoom = touches.size !== 1;
  };
  for (const type of ['pointerdown', 'pointerup', 'pointercancel'])
    renderer.domElement.addEventListener(type, track, true);

  // A long lens stands far away: keep it inside the clipping range, and keep depth precise.
  Object.assign(camera, { near: 4, far: 2000 });
  let preset = 'angle';
  let flight = null;
  const LENS = camera.fov;
  const probe = new THREE.PerspectiveCamera();
  function aim(name) {
    const view = rig.views[name];
    probe.copy(camera);
    probe.fov = view.fov || LENS;
    probe.aspect = camera.aspect;
    frameView(
      { camera: probe, size: stage.size },
      view,
      stage.size.width < 700 ? { cy: 0.46, rw: 0.92, rh: 0.72 } : { cy: 0.48, rw: 0.92, rh: 0.8 },
    );
    return { position: probe.position.clone(), target: new THREE.Vector3(...view.at), fov: probe.fov };
  }
  /** What the picture is wide, whatever the lens: used to change lens without a jump in size. */
  const spread = (fov) => Math.tan((fov * Math.PI) / 360);
  function setLens(fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  /** Puts the camera exactly at the end of its flight, and lets the visitor zoom from there. */
  function land() {
    const { position, target, fov } = flight;
    const distance = position.distanceTo(target);
    controls.minDistance = distance * 0.35;
    controls.maxDistance = distance * 1.9;
    setLens(fov);
    camera.position.copy(position);
    controls.target.copy(target);
    flight = null;
  }
  function view(name, instant) {
    preset = name;
    flight = aim(name);
    controls.minDistance = 0;
    controls.maxDistance = Infinity;
    if (instant || reducedMotion.matches) land();
    host
      .closest('#lab')
      ?.querySelectorAll('[data-view]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
    stage.request();
  }
  controls.addEventListener('start', () => {
    if (flight) land();
  });
  controls.addEventListener('change', () => stage.request());
  stage.onResize = () => view(preset, true);

  // Dragging parts: hooks along the ruler, pins along the grid.
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const front = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.85);
  const hit = new THREE.Vector3();
  let held = null;
  const cast = (event) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2);
    ray.setFromCamera(pointer, camera);
  };
  const world = new THREE.Vector3();
  const under = (event) => {
    cast(event);
    const rect = renderer.domElement.getBoundingClientRect();
    let best = null;
    for (const grip of rig.grips) {
      if (!grip.object.visible) continue;
      const bounds = new THREE.Box3().setFromObject(grip.object);
      bounds.getCenter(world).project(camera);
      const dx = ((world.x + 1) / 2) * rect.width - (event.clientX - rect.left);
      const dy = ((1 - world.y) / 2) * rect.height - (event.clientY - rect.top);
      const near = Math.abs(dx) < 34 && Math.abs(dy) < 60;
      if (near && (!best || Math.abs(dx) < best.dx)) best = { grip, dx: Math.abs(dx) };
    }
    return best?.grip || null;
  };
  if (rig.grips.length) {
    renderer.domElement.addEventListener(
      'pointerdown',
      (event) => {
        if (host.dataset.grips !== 'true') return;
        held = under(event);
        if (!held) return;
        controls.enabled = false;
        renderer.domElement.setPointerCapture(event.pointerId);
      },
      true,
    );
    renderer.domElement.addEventListener('pointermove', (event) => {
      if (held) {
        cast(event);
        if (ray.ray.intersectPlane(front, hit)) onGrip(held.move(hit));
      } else if (event.pointerType === 'mouse')
        renderer.domElement.style.cursor = host.dataset.grips === 'true' && under(event) ? 'grab' : '';
    });
    const release = () => {
      held = null;
      controls.enabled = true;
    };
    renderer.domElement.addEventListener('pointerup', release);
    renderer.domElement.addEventListener('pointercancel', release);
  }

  stage.onFrame((dt) => {
    let moving = rig.step(dt);
    if (rig.animate(dt)) moving = true;
    if (flight) {
      const k = 1 - Math.exp(-dt * 6);
      const from = camera.position.clone().sub(controls.target);
      const to = flight.position.clone().sub(flight.target);
      const size = from.length() * spread(camera.fov);
      const wanted = to.length() * spread(flight.fov);
      setLens(camera.fov + (flight.fov - camera.fov) * k);
      controls.target.lerp(flight.target, k);
      const direction = from.normalize().lerp(to.normalize(), k).normalize();
      camera.position
        .copy(controls.target)
        .addScaledVector(direction, (size + (wanted - size) * k) / spread(camera.fov));
      const done =
        Math.abs(size - wanted) < 0.01 && Math.abs(camera.fov - flight.fov) < 0.02 && direction.distanceTo(to) < 1e-3;
      if (done) land();
      else moving = true;
    }
    if (controls.update()) moving = true;
    return moving;
  });
  stage.start();
  view('angle', true);
  await Promise.race([Promise.all(pending), new Promise((resolve) => setTimeout(resolve, 6000))]);
  host.dataset.ready = 'true';
  return {
    rig,
    stage,
    view,
    set(state, instant) {
      const before = rig.frame?.();
      rig.set(state, instant);
      if (rig.frame && rig.frame() !== before) view(preset, instant);
      stage.request();
    },
    assemble(to, instant = false) {
      shownStage = to;
      rig.show(to, instant || reducedMotion.matches);
      stage.request();
    },
  };
}
