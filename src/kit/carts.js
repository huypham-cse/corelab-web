// Two carts on the mission band. They can be pulled and let go; the motion is in lab/models.js.
import { cart, contactShadow, cylinder, add, materials, THREE } from './parts.js';
import { clamp, createStage, frameView } from './stage.js';
import { CART_KG, NUT_KG, rollCarts } from '../lab/models.js';

export function createCarts(host) {
  const stage = createStage(host, { span: 44 });
  const carts = [0, 2].map((nuts, i) => ({
    model: cart({ label: String(i + 1) }),
    nuts,
    m: CART_KG + nuts * NUT_KG,
    x: 0,
    v: 0,
    held: false,
  }));
  const [one, two] = carts;
  const bumper = new THREE.Group();
  for (const z of [-1.8, 1.8]) add(bumper, cylinder(0.06, 1.7).rotateZ(Math.PI / 2), materials.wire, 5.75, 2.4, z);
  add(bumper, cylinder(0.09, 3.7).rotateX(Math.PI / 2), materials.rubber, 6.5, 2.4, 0);
  one.model.group.add(bumper);
  for (const c of carts) {
    c.model.group.add(contactShadow(11, 7.5, 0.55));
    stage.scene.add(c.model.group);
  }
  // The printed scale they run beside, ten centimetres to a tile.
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 150;
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#e8751a';
  pen.fillRect(0, 0, 1000, 150);
  pen.fillStyle = '#fff';
  for (let i = 0; i < 20; i++) pen.fillRect(i * 50, 0, i % 10 ? 5 : 9, i % 10 ? (i % 2 ? 34 : 56) : 96);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.repeat.x = 16;
  map.anisotropy = 8;
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(160, 1.5), new THREE.MeshBasicMaterial({ map }));
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(0, 0.02, 5.6);
  stage.scene.add(strip);

  let half = 23;
  stage.onResize = (width, height) => {
    // The scale lies in front of the wheels, so the view is never lower than 12 cm.
    half = Math.max(clamp(width / 56, 15, 27), (6 * width) / height);
    frameView(stage, { dir: [0, 12, 50], at: [0, 2.6, 0], w: 2 * half, h: 12 }, { cx: 0.5, cy: 0.54, rw: 1, rh: 1 });
    place();
  };
  function place() {
    for (const c of carts) {
      c.model.group.position.x = c.x;
      c.model.set({ travel: c.x, nuts: c.nuts });
    }
  }
  one.x = -half * 0.3;
  two.x = half * 0.45;

  stage.onFrame((dt) => {
    const parts = Math.ceil(dt / 0.004);
    for (let i = 0; i < parts; i++) rollCarts(carts, dt / parts, half - 5);
    place();
    return carts.some((c) => c.held || c.v);
  });

  // Take a cart, pull it along the scale and let go.
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector2();
  const front = new THREE.Plane(new THREE.Vector3(0, 0, 1), -3);
  const hit = new THREE.Vector3();
  const canvas3d = stage.renderer.domElement;
  const at = (event) => {
    const r = canvas3d.getBoundingClientRect();
    point.set(((event.clientX - r.left) / r.width) * 2 - 1, 1 - ((event.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(point, stage.camera);
    return ray.ray.intersectPlane(front, hit) ? hit : null;
  };
  const under = (event) => {
    const p = at(event);
    return p && p.y > -1.5 && p.y < 7 && carts.find((c) => Math.abs(c.x - p.x) < 6);
  };
  let hold = null;
  canvas3d.addEventListener('pointerdown', (event) => {
    const c = under(event);
    if (!c) return;
    hold = { c, grip: at(event).x - c.x, time: event.timeStamp };
    c.held = true;
    c.v = 0;
    canvas3d.setPointerCapture(event.pointerId);
    canvas3d.style.cursor = 'grabbing';
    stage.request();
  });
  canvas3d.addEventListener('pointermove', (event) => {
    if (!hold) {
      if (event.pointerType === 'mouse') canvas3d.style.cursor = under(event) ? 'grab' : '';
      return;
    }
    const p = at(event);
    if (!p) return;
    const dt = Math.max(0.001, (event.timeStamp - hold.time) / 1000);
    const x = clamp(p.x - hold.grip, 5 - half, half - 5);
    const v = clamp((x - hold.c.x) / dt, -90, 90);
    hold.c.v += (v - hold.c.v) * Math.min(1, dt * 25);
    hold.c.x = x;
    hold.time = event.timeStamp;
    stage.request();
  });
  const release = (event) => {
    if (!hold) return;
    if (event.timeStamp - hold.time > 90) hold.c.v = 0;
    hold.c.held = false;
    hold = null;
    canvas3d.style.cursor = '';
    stage.request();
  };
  canvas3d.addEventListener('pointerup', release);
  canvas3d.addEventListener('pointercancel', release);

  stage.start();
  place();
  return {
    /** Cart 1 comes in from the left edge and meets cart 2. */
    push() {
      one.x = -half - 7;
      two.x = half * 0.2;
      one.v = 44;
      two.v = 0;
      stage.request();
    },
  };
}
