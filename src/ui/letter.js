import { calm } from '../lib/device.js';

/**
 * The sent sheet folds into an envelope and leaves, then a new sheet drops in.
 * The folding sheet is a copy, so the form can be emptied as soon as this returns its promise.
 * Resolves when the new sheet starts to fall.
 */
export async function sendSheet(form) {
  if (calm()) return;
  const box = form.getBoundingClientRect();
  const third = box.height / 3;
  const layer = document.createElement('div');
  layer.className = 'letter';
  layer.ariaHidden = 'true';
  layer.style.cssText = `left:${form.offsetLeft}px;top:${form.offsetTop}px;width:${box.width}px;height:${box.height}px;--third:${third}px`;
  for (let i = 0; i < 3; i++) {
    const part = document.createElement('div');
    part.className = 'letter-part';
    part.style.top = i * third + 'px';
    const copy = form.cloneNode(true);
    copy.removeAttribute('id');
    copy.inert = true;
    copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    [...form.querySelectorAll('input, textarea')].forEach(
      (n, k) => (copy.querySelectorAll('input, textarea')[k].value = n.value),
    );
    copy.style.cssText = `position:absolute;left:0;top:${-i * third}px;width:${box.width}px;height:${box.height}px;margin:0;box-shadow:none`;
    const front = document.createElement('div');
    front.className = 'letter-front';
    front.append(copy);
    const back = document.createElement('div');
    back.className = 'letter-back';
    part.append(front, back);
    layer.append(part);
  }
  const cover = document.createElement('div');
  cover.className = 'letter-cover';
  cover.innerHTML =
    '<svg viewBox="0 0 300 110" preserveAspectRatio="none"><path d="M0 0H300V110H0z" fill="#fff"/><path d="M0 0L150 66L300 0" fill="#f3f7fd" stroke="#c3d2e6" stroke-width="1.5"/></svg><i></i>';
  layer.append(cover);
  form.parentElement.append(layer);
  form.style.visibility = 'hidden';
  const [head, , foot] = layer.children;
  const run = (node, frames, duration, more) =>
    node.animate(frames, { duration, fill: 'forwards', easing: 'cubic-bezier(0.5, 0, 0.3, 1)', ...more }).finished;
  foot.style.transformOrigin = '50% 0';
  head.style.transformOrigin = '50% 100%';
  head.style.zIndex = 3;
  try {
    await run(foot, [{ transform: 'rotateX(0)' }, { transform: 'rotateX(180deg)' }], 480);
    await run(head, [{ transform: 'rotateX(0)' }, { transform: 'rotateX(-180deg)' }], 480);
    await run(cover, [{ opacity: 0 }, { opacity: 1 }], 180);
    await run(
      layer,
      [
        { transform: 'none', offset: 0 },
        {
          transform: 'translate(-3%, 5%) scale(0.62) rotate(-7deg)',
          offset: 0.34,
          easing: 'cubic-bezier(0.6, 0, 0.9, 0.5)',
        },
        { transform: 'translate(75vw, -85vh) scale(0.34) rotate(14deg)', offset: 1 },
      ],
      1150,
      { easing: 'ease-out' },
    );
  } finally {
    layer.remove();
    form.style.visibility = '';
  }
  form.animate(
    [
      { translate: '0 -110%', rotate: '-5deg', offset: 0 },
      { translate: '0 0', rotate: '3deg', offset: 0.55 },
      { rotate: '-1.4deg', offset: 0.78 },
      { rotate: '0deg', offset: 1 },
    ],
    { duration: 900, easing: 'cubic-bezier(0.3, 0.6, 0.4, 1)' },
  );
}
