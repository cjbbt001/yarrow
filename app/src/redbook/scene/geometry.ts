import { BufferGeometry, Float32BufferAttribute } from 'three';

type Profile = [radius: number, height: number][];
const { sin, cos, abs, sign, PI } = Math;

/** Revolve a hand-drawn section about Z. The resulting parts share one draw call
 * per object. Material kind travels with each vertex, including the cut end
 * of the bamboo and the inside of the square hole. */
class TurnedShape {
  positions: number[] = [];
  normals: number[] = [];
  uv: number[] = [];
  surfaces: number[] = [];
  triangles: number[] = [];

  ring(profile: Profile, surface: number, segments: number) {
    for (const [k, [radius, z]] of profile.entries()) {
      const [r0, z0] = profile[Math.max(0, k - 1)];
      const [r1, z1] = profile[Math.min(profile.length - 1, k + 1)];
      for (let i = 0; i <= segments; i++) {
        const a = (2 * PI * i) / segments;
        const x = cos(a), y = sin(a);
        let dx = x, dy = y, nx = x, ny = y, h = z, r = radius;
        if (surface === 0) {
          // Rounded rectangular tray, with normals from its superellipse.
          dx = 5.12 * sign(x) * abs(x) ** (2 / 3.5);
          dy = 3.85 * sign(y) * abs(y) ** (2 / 3.5);
          nx = dx * abs(dx / 5.12) ** 1.5 / 5.12 ** 2;
          ny = dy * abs(dy / 3.85) ** 1.5 / 3.85 ** 2;
        } else if (surface <= 4) {
          // Preserve the bamboo's natural asymmetry around the node.
          r *= 1 + .013 * sin(3*a+.3) + .006 * sin(5*a+.72) + .004 * sin(7*a) + .005 * sin(2*a+z*.6);
          const node = Math.max(0, 1 - abs(z - .59) * 3);
          r += node * (.016 * sin(9*a+z) + .009 * sin(13*a-z*4) + .008 * sin(21*a+z*6));
          h += .022 * sin(2*a+1.7) * Math.min(1, Math.max(0, z-2));
          h += (.045 * sin(a+1.6) + .027 * sin(4*a-.3) + .012 * cos(7*a)) * Math.max(0, 1-abs(z-.59)*1.4);
        } else if (radius >= .32) {
          r *= 1 + .004*sin(4*a + surface) + .0021*cos(11*a) + .0018*cos(29*a);
          h += .0015 * sin(9*a+surface) + .0012 * sin(19*a+surface) + .00083 * cos(31*a);
          // Worn edges must stay within the rolling radius and thickness used by moveCoin.
          r = Math.min(1.046, r);
          h = Math.max(-.072, Math.min(.072, h));
        } else {
          // A true square aperture through both faces, also used in the shadow pass.
          r /= Math.max(abs(x), abs(y));
          nx = abs(x) > abs(y) ? sign(x) : 0;
          ny = nx === 0 ? sign(y) : 0;
        }
        const p = this.surfaces.length;
        this.positions.push(dx*r, dy*r, h);
        this.normals.push(nx*(z1-z0), ny*(z1-z0), r0-r1);
        this.uv.push(i / segments, z);
        this.surfaces.push(surface);
        if (k && i) {
          const q = p - segments - 1;
          this.triangles.push(p-1, q-1, q, p-1, q, p);
        }
      }
    }
    return this;
  }

  build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.normals, 3));
    g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2));
    g.setAttribute('surface', new Float32BufferAttribute(this.surfaces, 1));
    g.setIndex(this.triangles);
    return g;
  }
}

export function makeTray() {
  return new TurnedShape().ring([
    [.84,-.41],[.92,-.41],[.946,-.40],[.971,-.367],[.987,-.284],
    [.997,-.19],[1,-.09],[1,.13],[.999,.19],[.996,.231],[.991,.264],
    [.984,.283],[.977,.285],[.970,.284],[.961,.273],[.953,.246],[.938,.18],[.926,.11],
    [.914,.066],[.897,.028],[.873,.005],[.846,0],[.78,0],[0,0],
  ], 0, 168).build();
}

export function makeBamboo() {
  const shape = new TurnedShape();
  shape.ring([
    [0,0],[1.498,0],[1.55,.007],[1.582,.022],[1.61,.067],[1.626,.254],
    [1.643,.342],[1.674,.402],[1.702,.449],[1.696,.476],[1.674,.501],[1.646,.520],
    [1.666,.55],[1.689,.578],[1.723,.605],[1.727,.627],[1.713,.644],[1.685,.652],[1.634,.685],
    [1.60,.768],[1.588,.86],[1.563,1.22],[1.543,2.12],[1.581,3.49],
    [1.589,3.63],[1.588,3.676],[1.581,3.715],[1.571,3.737],[1.555,3.746],
  ], 1, 116);
  shape.ring([
    [1.555,3.746],[1.537,3.754],[1.507,3.76],[1.469,3.761],[1.3,3.761],[1.26,3.754],
    [1.236,3.743],[1.217,3.706],[1.204,3.663],
  ], 2, 116);
  shape.ring([
    [1.204,3.663],[1.202,3.594],[1.194,2.37],[1.2,.88],[1.172,.677],
    [1.12,.59],[1.02,.54],[.88,.515],[.46,.50],[0,.51],
  ], 3, 116);
  for (const z of [1.017, 1.070, 1.123]) {
    const cord: Profile = [];
    for (let i = 0; i <= 8; i++) {
      const a = PI * i / 4;
      cord.push([1.591 - (z - 1.017) * .083 + .035 * cos(a), z + .03 * sin(a)]);
    }
    shape.ring(cord, 4, 116);
  }
  return shape.build();
}

export function makeCoin(index: number) {
  return new TurnedShape().ring([
    [.31,-.041],[.768,-.041],[.789,-.045],[.812,-.064],[.841,-.071],[.947,-.070],
    [.99,-.072],[1.01,-.069],[1.029,-.062],[1.042,-.048],[1.046,-.026],[1.046,.03],
    [1.039,.05],[1.025,.063],[1.01,.069],[.992,.072],[.962,.070],[.836,.071],[.812,.066],[.798,.055],
    [.777,.041],[.76,.041],[.31,.041],[.301,.043],[.292,.061],[.28,.067],
    [.247,.067],[.236,.061],[.228,.044],[.227,-.044],[.235,-.063],
    [.246,-.066],[.283,-.066],[.296,-.057],[.31,-.041],
  ], 5 + index, 88).build();
}
