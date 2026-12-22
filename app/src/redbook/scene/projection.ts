import { Object3D, Vector3 } from 'three';
import { moveTube } from './motion';
import { coinWidth, paintCoin, type CoinPath } from './coinFlight';
import { FLIGHT_MS, RETURN_MS } from './timing';
import atlas from './pour.webp';
import tray from './tray.webp';
import tube from './tube.webp';
import front from './obverse.webp';
import back from './reverse.webp';

// Decode during question entry. The declarative CSS path remains available
// if an embedded browser cannot load the atlas or seek Web Animations.
let sheet: HTMLImageElement | undefined;
const sides: HTMLImageElement[] = [];
export function primeLayers() {
  if (sheet) return;
  for (const src of [atlas, tray, tube, front, back]) {
    const image = new Image();
    if (src === atlas) sheet = image;
    if (src === front || src === back) sides.push(image);
    image.src = src;
    image.decode?.().catch(() => {});
  }
}

export function layersAvailable() {
  return !!sheet?.naturalWidth && sides.every(s => s.complete && s.naturalWidth) &&
    typeof Element.prototype.animate === 'function';
}

const center = new Vector3();
const hand = new Object3D();
const up = new Vector3(0, .7, .715).normalize();

// Each atlas cell is centred on the actual bamboo midpoint, with half the
// camera width. Only the angle is quantised. Position follows the live pose.
export function pourPose(ms: number) {
  const t = ms / 1000;
  moveTube(hand, 1, t, 1);
  center.set(0, 0, 1.88).applyQuaternion(hand.quaternion).add(hand.position);
  const x = (center.x / 5.4 + .5) * 100;
  const y = ((6.11 - up.dot(center)) / 5.4 - .5) * 100;
  const frame = Math.min(31, Math.round(t * 36));
  return { x, y, frame };
}

export function projectPour(el: HTMLElement, paths: CoinPath[], faces: number[]) {
  const lift = el.querySelector<HTMLElement>('.lift')!;
  const tube = el.querySelector<HTMLElement>('.tube')!;
  const pour = el.querySelector<HTMLElement>('.pour')!;
  const strip = el.querySelector<HTMLElement>('.strip')!;
  const clips: Animation[] = [];
  function clip(target: Element, keys: Keyframe[], duration: number, easing = 'linear') {
    const animation = target.animate(keys, { duration, easing, fill: 'both' });
    animation.pause();
    clips.push(animation);
    return animation;
  }
  function clear() {
    for (const clip of clips) clip.cancel();
    lift.style.visibility = pour.style.visibility = '';
  }
  try {
    const lower = clip(lift, [
      {transform:'translateY(6%) scale(1.98)', offset:0, easing:'cubic-bezier(.25,.55,.36,1)'},
      {transform:'translateY(-.8%) scale(1.04)', offset:RETURN_MS / (RETURN_MS + FLIGHT_MS)},
      {transform:'translateY(-.8%) scale(1.04)', offset:1},
    ], RETURN_MS + FLIGHT_MS);
    const settle = clip(tube, [
      {transform:el.style.getPropertyValue('--pose') || 'none'}, {transform:'none'},
    ], 205, 'ease-out');
    const coins = Array.from(el.querySelectorAll<HTMLCanvasElement>('.castCoin'), (node, i) => {
      const c = node.getContext('2d');
      if (!c) throw new Error('No 2D canvas');
      node.style.width = coinWidth + '%';
      node.style.opacity = '0';
      let last = '';
      return (time: number) => {
        const pose = paths[i](time, faces[i]);
        if (!pose) return;
        const transform = 'translate3d(' + (100 * pose.x / coinWidth - 50) + '%,' +
          (100 * pose.y / coinWidth - 50) + '%,0)';
        if (transform === last) return;
        last = transform;
        node.style.transform = transform;
        node.style.opacity = String(pose.opacity);
        paintCoin(c, pose, sides[pose.front ? 0 : 1]);
      };
    });
    let previous = -1;
    function draw(elapsed: number) {
      const time = elapsed - RETURN_MS;
      lower.currentTime = Math.min(RETURN_MS + FLIGHT_MS, elapsed);
      settle.currentTime = Math.min(205, elapsed);
      lift.style.visibility = time < 0 ? '' : 'hidden';
      pour.style.visibility = time < 0 || time >= 1290 ? 'hidden' : 'visible';
      if (time >= 0 && time < 1290) {
        const {x, y, frame} = pourPose(time);
        pour.style.transform = 'translate3d(' + x + '%,' + y + '%,0)';
        if (previous !== frame) {
          strip.style.transform = 'translate3d(' + -(frame % 8) * 12.5 + '%,' + -Math.floor(frame / 8) * 25 + '%,0)';
          previous = frame;
        }
      }
      if (time > 0) for (const coin of coins) coin(Math.min(time, FLIGHT_MS));
    }
    return { draw, clear };
  } catch {
    clear();
    return null;
  }
}
