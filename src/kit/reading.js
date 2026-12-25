// The measuring board beside the big ruler on the homepage, live. The camera looks up at the hook.
import { hookeRig } from './rigs.js';
import { createStage, frameView, reducedMotion } from './stage.js';

export const READING = { dir: [-13, -4, 27], at: [-1.2, 8.1, 0], w: 14, h: 12.6 };

export function createReading(host, n) {
  const stage = createStage(host);
  const rig = hookeRig();
  rig.set({ n }, true);
  rig.show(99, true);
  stage.scene.add(rig.group);
  stage.onResize = () => frameView(stage, READING, { rw: 1, rh: 1 });
  stage.start();
  stage.onFrame((dt) => rig.animate(dt));
  return (count) => {
    rig.set({ n: count }, reducedMotion.matches);
    stage.request();
  };
}
