import { Object3D, Quaternion, Vector3 } from 'three';
import { approach, CONTACT_MS, EXIT_MS, FLIGHT_MS } from './timing';

const { sin, cos, abs, PI } = Math;
const up = new Vector3(0, 0, 1);
const right = new Vector3(1, 0, 0);
const across = new Vector3(0, 1, 0);
const height = 3.76;
const clamp = (x: number) => Math.max(0, Math.min(x, 1));
export function ease(min: number, max: number, t: number) {
  const v = clamp((t - min) / (max - min));
  return v * v * (3 - 2 * v);
}

// Clock continuity at release keeps the hand moving from its actual hold pose.
export function moveTube(tube: Object3D, held: number, released: number, sinceLetGo = released) {
  const u = Math.max(0, released);
  const t = held + u;
  const amplitude = approach(t / .11) * (1 - approach(sinceLetGo / .205));
  const phase = (t - .15) * 2 * PI / .58;
  const shake = amplitude * cos(phase);
  const tilt = .18 * amplitude * cos(phase - .37);
  const turn = new Quaternion();
  const axis = new Vector3();
  const rot = tube.quaternion.setFromAxisAngle(up, .055)
    .multiply(turn.setFromAxisAngle(across, tilt))
    .multiply(turn.setFromAxisAngle(right, .104 * amplitude * sin(phase + .32)));
  const base = tube.position.set(
    .43 * shake,
    -.32 + .13 * amplitude * sin(phase),
    1.6 + .60 * approach(t / .24) + .185 * amplitude * sin(2 * phase + .56),
  ).addScaledVector(axis.copy(up).applyQuaternion(rot), -1.6);

  if (released > 0) {
    // Pivot about the tube midpoint before the lip crosses the tray.
    const direction = new Vector3(
      -.48 + .18 * sin((u - .54) * 10) + .32 * ease(.515, .812, u),
      -.713,
      -.513 - .32 * ease(.53, .88, u),
    ).normalize();
    const blend = ease(.008, .464, u);
    rot.slerp(turn.setFromUnitVectors(up, direction), blend);
    const tip = new Vector3(
      .19 + .85 * sin((u - .525) * 8) + .63 * ease(.57, .84, u),
      .02 + .115 * cos(u * 12),
      2.64 - .24 * ease(.44, .75, u) + .43 * ease(.77, 1.03, u),
    );
    const half = axis.copy(up).applyQuaternion(rot).multiplyScalar(height * .5);
    base.add(half).lerp(tip.addScaledVector(direction, -height * .5), blend).sub(half);
    base.x += 8.7 * ease(.805, 1.392, u);
    base.y -= .58 * ease(.815, 1.28, u);
    base.z += .49 * sin(PI * blend);
  }
  rot.multiply(turn.setFromAxisAngle(up, .123 * shake));
}


// The tray keeps the original orthographic framing. Move the bamboo towards
// the viewer about its centre of mass, tipping the lip away just enough to
// read the fibres on the front. Its scale compensates for the parallel camera.
export function bringForward(tube: Object3D, amount: number) {
  const centre = new Vector3(0, 0, height / 2).applyQuaternion(tube.quaternion);
  tube.position.add(centre);
  tube.position.y -= 4.96 * amount;
  tube.position.z += 3.66 * amount;
  tube.scale.setScalar(1 + .86 * amount);
  tube.rotateX(-.37 * amount);
  centre.set(0, 0, height / 2).applyQuaternion(tube.quaternion);
  tube.position.addScaledVector(centre, -tube.scale.z);
}

// Six collision-checked arrangements, independent of the randomized faces.
const rests = [
  [[-2.48,-1.04,-.18],[-.41,-3.035,.35],[1.98,-.94,.095]],
  [[-2.26,-1.87,.24],[.12,-2.85,-.34],[1.47,-.39,.66]],
  [[-2.58,-2,-.57],[.24,-2.82,.23],[2.37,-.86,.41]],
  [[-2.46,-1.32,.72],[-.13,-2.96,-.12],[1.61,-.72,-.32]],
  [[-2.07,-.39,-.31],[.17,-3.17,.13],[2.26,-1.92,-.72]],
  [[-2.33,-1.65,-.195],[.05,-2.88,.49],[1.93,-.62,-.014]],
];
const rebounds = [[0,.10,.196], [.10,.06,.072], [.16,.047,.027]];
const trajectories = rests.map((arrangement, round) =>
  arrangement.map(([x,y,yaw], index) => {
    const start = EXIT_MS[index] / 1000;
    const contact = CONTACT_MS[index] / 1000;
    const spin = [2, 0, 1, 2, 0, 2][round] === index;
    const duration = spin ? FLIGHT_MS / 1000 - contact : [.44,.52,.47][index];
    const tilt = [.57,.43,.46][index] + (spin ? .46 : 0);
    const azimuth = sin(round * 14 + index) * .48 + .51;
    // The shaking motion has decayed before each coin reaches the lip.
    const pose = new Object3D();
    moveTube(pose, 1, start);
    const axis = up.clone().applyQuaternion(pose.quaternion);
    const lip = pose.position.addScaledVector(axis, height);
    const end = new Vector3(x, y, .072 * cos(tilt) + 1.046 * sin(tilt));
    const impact = lip.clone().lerp(end, .83).setZ(end.z);
    const velocity = axis.multiplyScalar(2.1).add(lip).sub(impact).setZ(lip.z - end.z - 1.21);
    const releaseRotation = pose.quaternion.multiply(new Quaternion().setFromAxisAngle(up, yaw - 1.45));
    const impactRotation = new Quaternion().setFromAxisAngle(up, azimuth)
      .multiply(new Quaternion().setFromAxisAngle(right, tilt))
      .multiply(new Quaternion().setFromAxisAngle(up, yaw - .73 - azimuth));
    return {start, contact, spin, duration, tilt, azimuth, yaw, lip, end, impact, velocity, releaseRotation, impactRotation};
  })
);

export function moveCoin(coin: Object3D, tube: Object3D, round: number, index: number, face: number, t: number) {
  const track = trajectories[round][index];
  const { start, contact, spin, duration, tilt, yaw, lip, end, impact } = track;
  coin.visible = t >= start - .127;
  if (!coin.visible) return;

  const turn = new Quaternion();
  const rot = coin.quaternion;
  const pos = coin.position;
  if (t < start) {
    pos.copy(up).multiplyScalar(height - 1.83 * (start - t) / .127)
      .applyQuaternion(tube.quaternion).add(tube.position);
    rot.copy(tube.quaternion).multiply(turn.setFromAxisAngle(up, yaw - 1.45));
  } else if (t < contact) {
    const f = (t - start) / (contact - start);
    pos.copy(lip).lerp(impact, f).addScaledVector(track.velocity, f * (1-f) ** 2);
    pos.z += track.velocity.z * f * f * (1-f);
    rot.slerpQuaternions(track.releaseRotation, track.impactRotation, f * (.57 + .43*f));
  } else {
    const age = t - contact;
    const w = clamp(age / duration);
    let angle = tilt * (1-w) ** 1.61;
    let azimuth = track.azimuth;
    pos.copy(impact).lerp(end, 1 - (1-w) ** 2.15);
    if (spin) {
      const precession = 2 * PI * w * (1.46 + 2.61 * w);
      pos.x += .14 * (1-w) * sin(precession);
      pos.y += .075 * (1-w) * sin(1.5 * precession);
      azimuth += precession;
    } else {
      angle *= .11 + .89 * abs(cos(12.6 * w));
    }
    // Keep the rolling rim tangent to the wood between soft rebounds.
    pos.z = .072 * cos(angle) + 1.046 * sin(angle);
    for (const [offset, length, amplitude] of rebounds) {
      const f = clamp((age - offset) / length);
      pos.z += 4 * f * (1 - f) * amplitude;
    }
    rot.setFromAxisAngle(up, azimuth)
      .multiply(turn.setFromAxisAngle(right, angle))
      .multiply(turn.setFromAxisAngle(up, yaw - .73 * (1-w) ** 2.3 - azimuth));
  }
  // Choose which side faces up without changing the simulated path.
  if (face === 3) rot.multiply(turn.setFromAxisAngle(across, PI));
}
