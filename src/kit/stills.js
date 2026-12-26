// Poses for the still images. Used only by scripts/render-kit.mjs.
import { box, contactShadow, cylinder, hangingLoad, kitBox, materials, nut, pending, pushPin, THREE } from './parts.js';
import { restState, rigFactories } from './rigs.js';
import { READING } from './reading.js';
import { ROOM } from './origin.js';
import { roomDrawing } from './room.js';

import { createStage, frameView } from './stage.js';
import { collision, orbit, ramp } from '../lab/models.js';

const kits = {
  'kit-hero': [{}, { dir: [19, 27, 46], at: [0, 1.6, 0], w: 36, h: 24 }],
  'kit-open': [{ lid: 1 }, { dir: [15, 30, 50], at: [0, 8, -3], w: 40, h: 36 }],
  'kit-inside': [
    { lid: 1, book: 1 },
    { dir: [5, 47, 38], at: [-1.5, 0.5, 5.5], w: 37, h: 40 },
  ],
  'kit-layers': [
    { lid: 1, layers: 1 },
    { dir: [27, 20, 50], at: [0, 10, -1], w: 42, h: 32 },
  ],
  'kit-board': [
    { layers: 1, empty: 1, stand: 1 },
    { dir: [13, 6, 46], at: [0, 9.8, -2], w: 34, h: 22 },
  ],
};
const moments = {
  'moment-luc': { d2: 5.75 },
  'tong-hop-luc': { spread: 5 },
  'dinh-luat-hooke': { n: 6 },
  'bao-toan-co-nang': { mark: ramp({ height: 7 }).mark(0.32) },
  'va-cham': collision({ type: 'soft', speed: 0.5 }).at(0.2),
  'luc-huong-tam': { distance: 100 * orbit({ speed: 0.6 }).distance(0.35) },
};

// In the giving and fund pictures a line drawing is something still wanted, and a solid object exists.
const ink = (color, more) => new THREE.MeshBasicMaterial({ color, ...more });
/** The edges of a shape as round wires, so their width is in centimetres and not one pixel. */
function wires(geometry, material, radius) {
  const points = new THREE.EdgesGeometry(geometry, 25).attributes.position;
  const mesh = new THREE.InstancedMesh(cylinder(1, 1, 6), material, points.count / 2);
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < points.count; i += 2) {
    const a = new THREE.Vector3().fromBufferAttribute(points, i);
    const b = new THREE.Vector3().fromBufferAttribute(points, i + 1);
    const length = a.distanceTo(b);
    const turn = new THREE.Quaternion().setFromUnitVectors(up, b.clone().sub(a).normalize());
    const size = new THREE.Vector3(radius, length, radius);
    mesh.setMatrixAt(i / 2, new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), turn, size));
  }
  return mesh;
}
/** A field of drawn boxes, one per class still waiting, and the one real kit. `given` shows them all real. */
function classBoxes({ scene, key }, given) {
  scene.fog = new THREE.Fog('#eaf2fb', 120, 330);
  const line = ink('#4f7fc6');
  const paper = ink('#f3f8fe', { polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 });
  const shapes = [
    [box(30, 5, 20), 0, 0],
    [new THREE.PlaneGeometry(8.6, 4.2), -10, 10.05],
  ];
  for (let row = 0; row < 7; row++)
    for (let column = -8; column < 7; column++) {
      if (row === 0 && (column === 0 || column === 1)) continue;
      const [x, z] = [column * 46 + 10, 2 - row * 44];
      if (given) {
        const real = kitBox();
        real.root.position.set(x, 0, z);
        const under = contactShadow(30, 20, 0.35);
        under.position.set(x, 0.02, z);
        scene.add(real.root, under);
        continue;
      }
      const drawn = new THREE.Group();
      for (const [shape, x, z] of shapes) {
        const part = new THREE.Group();
        part.add(new THREE.Mesh(shape, paper), wires(shape, line, 0.09));
        part.position.set(x, 2.5, z);
        drawn.add(part);
      }
      drawn.position.set(x, 0, z);
      scene.add(drawn);
    }
  const kit = kitBox();
  kit.set({ lid: 1, layers: 0.8 });
  kit.root.scale.setScalar(1.12);
  kit.root.position.set(34, 0, 4);
  kit.root.rotation.y = -0.3;
  const shadow = contactShadow(33, 22, 0.5);
  shadow.position.set(34, 0.02, 4);
  shadow.rotation.z = -0.3;
  scene.add(kit.root, shadow);
  Object.assign(key.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60 });
  key.shadow.camera.updateProjectionMatrix();
  return { dir: [4, 13, 50], at: [2, 13, 0], w: 128, h: 56 };
}
/** The loaded rubber band of the fund board, with its ten nuts drawn or solid. */
function fundHook({ scene }, solid) {
  const pin = pushPin();
  pin.position.set(0, 9, -1);
  const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 12, 80), materials.rubber);
  band.scale.set(0.8, 3.3, 1);
  band.position.y = 5.6;
  const load = hangingLoad(10);
  load.userData.setNuts(solid ? 10 : 0);
  load.position.y = 2.3;
  scene.add(pin, band, load);
  const shape = nut(new THREE.Group(), 0, 0, 0).geometry;
  for (let i = 0; !solid && i < 10; i++) {
    const drawn = wires(shape, ink('#8fb0f0'), 0.018);
    drawn.position.y = 2.3 - 2.35 - (i + 1) * 0.62;
    drawn.rotation.y = i * 0.37;
    scene.add(drawn);
  }
  return { dir: [-14, 5, 40], at: [0, 1.4, 0], w: 8, h: 18.5 };
}
function steelNut({ scene }) {
  const group = new THREE.Group();
  nut(group, 0, -0.3, 0);
  group.rotation.set(1.05, 0.5, 0.12);
  scene.add(group);
  return { dir: [0, 0, 20], at: [0, 0, 0], w: 1.75, h: 1.6 };
}
const scenes = {
  'class-boxes': (stage) => classBoxes(stage, false),
  'class-boxes-given': (stage) => classBoxes(stage, true),
  'hook-drawn': (stage) => fundHook(stage, false),
  'hook-solid': (stage) => fundHook(stage, true),
  'steel-nut': steelNut,
};

export async function renderStill(name, [width, height]) {
  const host = document.getElementById('host');
  host.replaceChildren();
  host.style.cssText = `position:relative;width:${width}px;height:${height}px`;
  const stage = createStage(host);
  stage.renderer.setPixelRatio(1);
  stage.start();
  let region;
  let view;
  if (scenes[name]) {
    view = scenes[name](stage);
    region = name.startsWith('class-boxes') ? { cy: 0.6, rw: 1, rh: 1 } : { rw: 0.95, rh: 0.95 };
    // Cut-outs have no floor to throw a shadow on.
    if (!name.startsWith('class-boxes'))
      stage.scene.traverse((node) => node.material?.isShadowMaterial && (node.visible = false));
  } else if (name.startsWith('reading-')) {
    const rig = rigFactories['dinh-luat-hooke']();
    rig.set({ n: Number(name.slice(8)) }, true);
    rig.show(99, true);
    stage.scene.add(rig.group);
    view = READING;
    region = { rw: 1, rh: 1 };
  } else if (kits[name]) {
    const [state, frame] = kits[name];
    view = frame;
    const kit = kitBox();
    kit.set({ lid: 0, book: 0, layers: 0, stand: 0, empty: 0, ...state });
    stage.scene.add(kit.root);
    if (!state.stand) stage.scene.add(contactShadow(30, 20, 0.4));
  } else if (name.startsWith('room-')) {
    // The origin story shows a laboratory in line, then the box that takes its place in the same view.
    view = ROOM;
    if (name === 'room-lines') {
      const room = roomDrawing();
      room.set({ draw: 1, sink: 0, fade: 0 });
      stage.scene.add(room.group);
    } else {
      const kit = kitBox();
      kit.set({ lid: 1, book: 1 });
      stage.scene.add(kit.root, contactShadow(30, 20, 0.4));
    }
  } else {
    // board-front lines up with the 640 × 420 handbook drawing: 20 units per centimetre, point C at (320, 44).
    const id = name === 'board-front' ? 'dinh-luat-hooke' : name;
    const rig = rigFactories[id]();
    rig.set({ ...restState[id], ...moments[id] }, true);
    rig.show(99, true);
    stage.scene.add(rig.group);
    view = rig.views.angle;
    if (name === 'board-front') {
      view = { dir: [0, 0, 400], at: [0, 18.31 - 8.3, 0], w: 32, h: 21 };
      region = { rw: 1, rh: 1 };
      stage.camera.fov = 4;
      stage.camera.updateProjectionMatrix();
    }
  }
  await Promise.all(pending);
  frameView(stage, view, region);
  stage.draw();
  const data = stage.renderer.domElement.toDataURL('image/png');
  stage.renderer.dispose();
  stage.renderer.forceContextLoss();
  return data;
}
