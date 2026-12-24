// Poses for the still images. Used only by scripts/render-kit.mjs.
import { contactShadow, kitBox, pending } from './parts.js';
import { restState, rigFactories } from './rigs.js';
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

export async function renderStill(name, [width, height]) {
  const host = document.getElementById('host');
  host.replaceChildren();
  host.style.cssText = `position:relative;width:${width}px;height:${height}px`;
  const stage = createStage(host);
  stage.renderer.setPixelRatio(1);
  stage.start();
  let region;
  let view;
  if (kits[name]) {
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
