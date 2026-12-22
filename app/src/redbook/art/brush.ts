// Shared brushwork for the round silk landscapes. Units are pixels at 1080 × 1440.
type Paint = string | CanvasGradient;
type Motif = () => void;
interface Tools {
  c: CanvasRenderingContext2D;
  local(x: number, y: number, angle: number, scale: number, draw: Motif): void;
  grad(x: number, y: number, x2: number, y2: number, ...colors: string[]): CanvasGradient;
  oval(x: number, y: number, rx: number, ry: number, fill: Paint, angle?: number): void;
  line(color: Paint, width: number, path: Path2D): void;
  draw(d: string, fill?: Paint, outline?: Paint, width?: number): Path2D;
  vein(
    color: Paint,
    width: number,
    x: number,
    y: number,
    mx: number,
    my: number,
    ex: number,
    ey: number,
  ): void;
  rnd(min?: number, max?: number): number;
  flecks(x: number, y: number, r: number, n: number): void;
  blade(
    x: number,
    y: number,
    angle: number,
    length: number,
    breadth: number,
    bend: number,
    light?: boolean,
  ): void;
  dew(x: number, y: number): void;
  stem(d: string, t: number): void;
  ripple(x: number, y: number, r: number): void;
  cranes: Motif;
  maple: Motif;
  plum: Motif;
  koi: Motif;
  lotus: Motif;
  pine: Motif;
  bamboo: Motif;
  reeds: Motif;
}

export function brushes(tools: Tools) {
  const { c, grad, oval, line, rnd, local, draw, vein } = tools;
  function sun(x: number, y: number, r: number, color = '#bf5733') {
    oval(x, y, r, r, grad(x, y - r, x, y + r, color + 'ec', color + 'bd', '#f1bc6680'));
    for (const i of [1, 1.06]) {
      c.beginPath();
      c.arc(x, y, r * i, 0, 2 * Math.PI);
      c.lineWidth = 1.6;
      c.strokeStyle = '#bc893b92';
      c.stroke();
    }
    for (let i = 0; i < 65; i++) {
      const v = rnd(-0.95, 0.95),
        d = r * Math.sqrt(1 - v * v);
      const u = rnd(-d, d);
      oval(x + u, y + r * v, Math.min(d - Math.abs(u), rnd(1, r * 0.21)), rnd(0.35, 1.6), '#ffecb536');
    }
  }

  function cloud(x: number, y: number, scale: number) {
    local(x, y, 0, scale, () => {
      const body =
        'M-134 9 Q-105 12 -82 -1 Q-61 -14 -36 -11 C-50 -36 -18 -52 3 -37 C26 -69 75 -49 64 -19 Q91 -30 108 -7 L141 -7 C119 -1 100 3 82 1 C61 0 46 16 19 16 L-65 16 Q-40 12 -26 3 Q-60 16 -134 9Z';
      draw(body, grad(0, -48, 0, 16, '#fff5d9ca', '#fff9e89c', '#f8efd449'), '#af874786', 1.3);
      draw(
        'M-75 3 Q-38 -14 -8 -10 C-31 -9 -32 -33 -15 -32 C0 -31 -3 -17 -11 -22 M-6 -11 Q17 -14 23 -27 C36 -54 66 -24 42 -17 Q31 -15 34 -25 M36 0 Q62 -16 89 -10 M-7 6 Q7 7 23 0',
        undefined,
        '#be8e49a0',
        1.4,
      );
    });
  }

  // Mountain ridges are filled with graded mineral blue-green and lightly hatched.
  function hills(x: number, y: number, w: number, h: number, color = '#34695e') {
    local(x, y, 0, 1, () => {
      for (let j = 0; j < 3; j++) {
        const peak = rnd(0.32, 0.74);
        const z = Array.from({ length: 161 }, (_, i) => {
          const u = i / 160;
          return (
            (1 - Math.min(1, Math.pow(Math.abs(u - peak) * 1.65, 0.58)) * 0.83) *
            (0.89 + 0.08 * Math.cos(24 * u + j * 2) + 0.05 * Math.cos(57 * u - j))
          );
        });
        let v = 0;
        const top = z.map((a, i) => {
          v = v * 0.72 + rnd(-0.013, 0.013);
          return h * (1 - (0.985 - 0.225 * j) * (a + v) * Math.pow(Math.sin((i * Math.PI) / 160), 0.32));
        });
        const edge = new Path2D();
        top.forEach((t, i) => {
          if (i) edge.lineTo((i * w) / 160, t);
          else edge.moveTo(0, t);
        });
        line(j === 2 ? '#a582418f' : color + '5b', 1.35, edge);
        edge.closePath();
        c.fillStyle = grad(
          0,
          Math.min(...top),
          0,
          h,
          color + ['8c', 'ad', 'ed'][j],
          color + '64',
          color + '00',
        );
        c.fill(edge);
        for (let i = 1; i < 160; i++) {
          const u = (w * i) / 160,
            t = top[i],
            s = rnd(0.12, 0.93) * (h - t),
            d = (u - w * peak) * 0.35;
          const pigment = i % 5 ? '#26453523' : '#fadd9c72';
          vein(pigment, rnd(0.5, 2.7), u, t + 1, u + d * 0.15, t + s * 0.52, u + d * 0.39, t + s);
          if (i % 3 === 0) oval(u, t - 2, rnd(1, 4), rnd(1, 3), color + '8d');
        }
      }
    });
  }

  function water(x: number, y: number, w: number, h: number, color = '#457e77') {
    local(x, y, 0, 1, () => {
      oval(w / 2, h / 2, w * 0.5, h * 0.49, grad(0, 0, 0, h, color + '05', color + '58', color + '00'));
      for (let i = 0; i < 95; i++) {
        const t = rnd(0.015, 0.99),
          r = 0.49 * Math.sqrt(1 - (t * 2 - 1) ** 2) * w;
        const u = w / 2 + rnd(-r, r),
          d = Math.min(rnd(0.02, 0.25) * w, w * 0.5 + r - u);
        const paint = i % 4 === 0 ? '#b9914ba0' : i % 3 ? '#fff7df91' : color + '6e';
        vein(paint, rnd(0.7, 2.5), u, h * t, u + d / 2, h * t + rnd(-5, 6), u + d, h * t + rnd(-3, 3));
      }
    });
  }
  return { ...tools, sun, cloud, hills, water };
}
export type Brush = ReturnType<typeof brushes>;
export type Scene = (b: Brush) => void;
