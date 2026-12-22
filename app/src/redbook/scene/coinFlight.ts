import { Object3D, Vector3 } from 'three';
import { moveCoin, moveTube } from './motion';
import { EXIT_MS, FLIGHT_MS } from './timing';

const eye = new Vector3(0, -.715, .7).normalize();
const up = new Vector3(0, eye.z, -eye.y);
const right = new Vector3();
const down = new Vector3();
const normal = new Vector3();
const radius = 1.046;
const halfThickness = .095;
const padding = 1.34;
const plane = 10.8;
export const coinWidth = 100 * 2 * radius * padding / plane;
const tau = Math.PI * 2;

// Project the cylinder, including its two different faces. The side wall
// takes over when a coin turns edge-on, without clamping the face angle.
export function coinFlight(round: number, index: number) {
  const tube = new Object3D(), coin = new Object3D();
  const exit = EXIT_MS[index];
  return (ms: number, face: number) => {
    if (ms <= exit - 40) return null;
    const t = Math.min(ms, FLIGHT_MS) / 1000;
    if (ms < exit) moveTube(tube, 1, t);
    moveCoin(coin, tube, round, index, face, t);
    normal.set(0, 0, 1).applyQuaternion(coin.quaternion);
    const front = normal.dot(eye) >= 0;
    if (!front) normal.negate();
    right.set(front ? 1 : -1, 0, 0).applyQuaternion(coin.quaternion);
    down.set(0, -1, 0).applyQuaternion(coin.quaternion);
    const a = up.dot(normal), b = normal.x;
    // Tangent to the projected rim. Use the texture's Y axis for a stable
    // spin angle even when the apparent height of the face reaches zero.
    const spin = Math.atan2(b * up.dot(down) - a * down.x, a * right.x - b * up.dot(right));
    const aspect = Math.abs(normal.dot(eye));
    const depth = halfThickness * Math.hypot(a, b) / radius;
    const lift = Math.max(0, coin.position.z - .072 * Math.abs(normal.z) -
      radius * Math.hypot(normal.x, normal.y));
    return {
      x: 100 * (.5 + coin.position.x / plane),
      y: 100 * (6.11 - up.dot(coin.position)) / plane,
      rotation: Math.atan2(b, a), spin, front, aspect, depth, lift,
      light: -.48 * normal.x + .32 * normal.y + .81 * normal.z,
      opacity: Math.min(1, (ms - exit + 40) / 40),
    };
  };
}

export type CoinPath = ReturnType<typeof coinFlight>;
type Pose = NonNullable<ReturnType<CoinPath>>;

function rim(c: CanvasRenderingContext2D, p: Pose) {
  const { aspect: h, depth: d } = p;
  if (d < .001) return;
  c.beginPath();
  c.ellipse(0, d, 1, h, 0, Math.PI, 0, true);
  c.ellipse(0, -d, 1, h, 0, 0, Math.PI);
  c.closePath();
  const metal = c.createLinearGradient(-1, 0, 1, 0);
  const glint = .29 + .13 * Math.sin(p.rotation);
  metal.addColorStop(0, '#503018');
  metal.addColorStop(glint - .11, '#966037');
  metal.addColorStop(glint, '#c5975a');
  metal.addColorStop(glint + .07, '#87582b');
  metal.addColorStop(.57, '#553318');
  metal.addColorStop(.77, '#382410');
  metal.addColorStop(.91, '#72532c');
  metal.addColorStop(1, '#d99c58');
  c.fillStyle = metal;
  c.fill();
  c.lineWidth = .014;
  c.strokeStyle = '#392211';
  c.stroke();
  // Wear is fixed to the coin, so small casting marks turn along with it.
  for (let i = 0; i < 22; i++) {
    const a = p.spin + i * 2.4;
    if (Math.sin(a) <= 0) continue;
    const x = Math.cos(a), y = h * Math.sin(a);
    c.fillStyle = i % 4 ? '#2c170c45' : '#e9b26d8a';
    c.fillRect(x, y - .55 * d, .007 + .006 * (i % 3), d * (.6 + (i % 4) * .23));
  }
  c.beginPath();
  c.ellipse(0, .48 * d, 1, h, 0, .06, Math.PI - .06);
  c.strokeStyle = 'rgba(234,177,94,.38)';
  c.stroke();
}

function face(c: CanvasRenderingContext2D, image: HTMLImageElement, p: Pose) {
  const h = p.aspect;
  if (h < .006) return;
  c.save();
  c.translate(0, -p.depth);
  c.save();
  c.scale(1, h);
  c.rotate(p.spin);
  // The rear opening is displaced behind the front. Only its overlap with
  // the front opening is transparent. This also closes the hole at grazing angles.
  const gap = 2 * p.depth / h;
  const size = .214;
  c.save();
  c.beginPath();
  c.rect(-size, -size, 2 * size, 2 * size);
  c.clip();
  c.rect(Math.sin(p.spin) * gap - size, Math.cos(p.spin) * gap - size, 2 * size, 2 * size);
  c.fillStyle = '#573219';
  c.fill('evenodd');
  c.restore();
  c.drawImage(image, -1, -1, 2, 2);
  c.restore();
  // A window reflection travels over the patina rather than rotating with the stamp.
  c.globalCompositeOperation = 'source-atop';
  c.beginPath();
  c.ellipse(0, 0, .999, h, 0, 0, tau);
  c.clip();
  const shade = Math.max(0, .8 - p.light);
  if (shade > 0) {
    c.fillStyle = 'rgba(32,16,4,' + Math.min(.59, shade * .45) + ')';
    c.fillRect(-1, -1, 2, 2);
  }
  const pos = Math.max(-1, Math.min(1, (p.light - .72) * 4 - .55));
  const gloss = c.createLinearGradient(pos - .46, -.12, pos + .46, .12);
  gloss.addColorStop(0, 'rgba(255,229,168,0)');
  gloss.addColorStop(.5, 'rgba(255,234,184,' + (.044 + Math.max(0, p.light - .79) * .95) + ')');
  gloss.addColorStop(1, 'rgba(255,229,168,0)');
  c.fillStyle = gloss;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

export function paintCoin(c: CanvasRenderingContext2D, p: Pose, image: HTMLImageElement) {
  const side = c.canvas.width;
  const scale = side / (2 * padding);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, side, side);
  c.setTransform(scale, 0, 0, scale, side / 2, side / 2);
  c.save();
  c.rotate(p.rotation);
  rim(c, p);
  face(c, image, p);
  c.restore();
  // Shadow on the tray contracts and darkens on each of the three contacts.
  if (p.lift < .65) {
    c.save();
    c.globalCompositeOperation = 'destination-over';
    c.translate(.045, .092 + .38 * p.lift);
    c.scale(1, .71);
    const shadow = c.createRadialGradient(0, 0, .15, 0, 0, 1.26);
    shadow.addColorStop(0, 'rgba(44,18,2,.24)');
    shadow.addColorStop(.64, 'rgba(49,24,4,.65)');
    shadow.addColorStop(1, 'rgba(42,19,3,0)');
    c.fillStyle = shadow;
    c.globalAlpha = (1 - p.lift / .65) * Math.min(1, .4 + p.aspect);
    c.fillRect(-1.26, -1.26, 2.52, 2.52);
    c.restore();
  }
}
