import type { Brush } from './brush';

const { PI, cos, sin } = Math;
const gold = '#b7833a',
  light = '#f5dab0',
  jade = '#2b5c54',
  red = '#ac422c';

// Broken edges, mineral washes, fine vertical wrinkles and moss. y is the summit.
function cliff(b: Brush, x: number, y: number, w: number, h: number, hue = jade, lean = 0.1) {
  const { c, rnd, grad, line, oval, vein, local } = b;
  local(x, y, 0, 1, () => {
    const p = new Path2D();
    const profile = (t: number) => lean * t + (0.11 + 0.4 * t) + 0.05 * sin(t * 12) + 0.02 * cos(t * 30);
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 85; i++) {
        const t = side < 0 ? 1 - i / 85 : i / 85;
        const u = w * (side * profile(t) + lean * t + rnd(-0.018, 0.018));
        if (!i && side < 0) p.moveTo(u, t * h);
        else p.lineTo(u, t * h + rnd(-3, 3));
      }
    }
    c.fillStyle = grad(0, 0, 0, h, hue, hue + 'e7', hue + '99', hue + '00');
    c.fill(p);
    line(grad(0, 0, 0, h, gold, '#b8aa78a0', gold + '00'), 1.7, p);
    c.save();
    c.clip(p);
    c.globalAlpha = 0.75;
    c.fillStyle = grad(0, 0, 0, h, '#d6b67555', '#356a6655', '#f9edb600');
    c.fillRect(-w, 0, w * 2, h);
    for (let i = 0; i < 115; i++) {
      const u = rnd(-0.6, 0.6) * w,
        v = rnd(-0.02, 0.76) * h;
      const d = rnd(0.03, 0.27) * h;
      vein(
        i % 5 === 0 ? '#f5d78b71' : i % 2 ? '#163e3339' : '#fff8c929',
        rnd(0.4, 3),
        u,
        v,
        u - w * 0.025,
        v + d * 0.62,
        u + lean * d * 0.6 + rnd(-9, 9),
        v + d,
      );
    }
    c.restore();
    for (let i = 0; i < 45; i++) {
      const t = rnd(0, 0.54);
      const u = w * ((i % 2 ? 1 : -1) * profile(t) + lean * t);
      oval(u + rnd(-5, 5), t * h, rnd(1, 6), rnd(0.8, 2.8), i % 3 ? '#1c483cc5' : '#bea456c9', -0.35);
    }
  });
}

function sail(b: Brush, x: number, y: number, s: number) {
  const { draw, grad, vein, local, ripple } = b;
  local(x, y, 0, s, () => {
    ripple(0, 12, 123);
    draw(
      'M-151 -43Q-77 -12 145 -36L104 3Q-20 18 -105 3Z',
      grad(2, -46, 6, 8, '#a7522f', '#532e20', '#203c31'),
      gold,
      2,
    );
    vein(light, 2, -135, -35, -35, -5, 133, -31);
    draw('M-84 -32V-68H0V-30M-101 -62L-65 -86H-31L13 -62Z', '#77402c', gold, 2);
    for (let i = -78; i < -6; i += 16) vein(light, 2, i, -58, i, -48, i, -33);
    draw('M26 -20V-287M-52 -79V-177', undefined, '#653e2b', 4);
    draw(
      'M27 -270Q-67 -319 -143 -259Q-68 -276 27 -207Z',
      grad(-139, -280, 21, -245, '#e59149', red, '#742821', '#cf6340'),
      gold,
      1.8,
    );
    draw('M21 -262Q-51 -292 -105 -268Q-55 -272 21 -223Z', undefined, light, 1.5);
    draw('M-51 -177L-114 -154L-51 -144Z', red, gold);
    draw(
      'M27 -188Q137 -144 124 -60L28 -37Z',
      grad(34, -90, 136, -99, '#e2ba68', '#fff6cd', '#d1984a'),
      gold,
      1.8,
    );
    for (let i = 1; i < 8; i++) {
      const f = i / 8;
      vein(
        '#8d512c',
        1.5,
        27,
        -188 + 151 * f,
        29 + 86 * f * (2 - f),
        -188 + 105 * f,
        27 + 110 * f * (2 - f) - 13 * f * f,
        -188 + 88 * f + 40 * f * f,
      );
    }
    b.oval(26, -288, 5, 5, gold);
  });
}

function twigFruit(b: Brush, x: number, y: number, r: number) {
  const { local, grad, draw, vein, oval } = b;
  local(x, y, 0, r / 60, () => {
    const g = b.c.createRadialGradient(-22, -16, 2, 0, 6, 71);
    g.addColorStop(0, '#f8bb55');
    g.addColorStop(0.67, '#ca531f');
    g.addColorStop(1, '#812e20');
    draw('M0 -38C-84 -68 -74 55 -13 55Q0 63 16 55C87 58 74 -66 0 -38', g, '#ac5835');
    for (let i = -2; i <= 2; i++) vein('#e8ae5255', 1.5, 0, -41, i * 36, 5, i * 8, 55);
    oval(-26, -7, 14, 6, '#fff3c45a', -0.65);
    draw(
      'M0 -42Q-19 -60 -43 -29Q-15 -35 -8 -23Q3 -17 11 -32L42 -24Q32 -50 0 -42',
      grad(0, -49, 7, -23, jade, '#ae8e3a'),
      '#6c5725',
    );
    b.flecks(4, 16, 37, 58);
  });
}

function swallow(b: Brush, x: number, y: number, s: number, a = 0) {
  b.local(x, y, a, s, () => {
    b.draw(
      'M-79 16L-48 1Q-42 -15 -25 -11C-42 -42 -23 -83 -14 -91Q-19 -48 8 -19Q34 -34 68 -66C63 -36 54 -22 23 -6L115 38L64 25L99 59L4 14Q-34 24 -49 6Z',
      b.grad(-36, -60, 17, 38, '#54705f', '#132f31', '#385547'),
      '#4a4834',
      1,
    );
    b.draw('M-39 11Q-18 13 -6 0L37 21Q-14 14 -39 11', '#f1e7c6');
    b.oval(-32, -1, 2, 2, light);
    for (let i = 0; i < 5; i++) b.vein('#c1c29366', 1, 13, -6, 40 + i * 4, -34, 47 + i * 4, -48);
  });
}

function ledge(b: Brush, x: number, y: number, w: number, color = jade) {
  const { c, draw, grad, rnd, vein } = b;
  b.local(x, y, 0, 1, () => {
    const p = draw(
      'M0 6 Q71 -34 180 -22 T510 -41 L710 196 H133Z',
      grad(40, -37, 24, 166, color, color + 'a9', color + '00'),
    );
    c.save();
    c.clip(p);
    for (let i = 0; i < 84; i++) {
      const u = rnd(0, w),
        v = rnd(-12, 100);
      vein(i % 2 ? '#e8c77870' : '#203d3b40', rnd(0.7, 2), u, v, u + 45, v - 6, u + 87, v + 6);
    }
    c.restore();
    draw('M0 6Q71 -34 180 -22T510 -41', undefined, '#b6934d', 2);
    b.flecks(146, 9, 114, 78);
  });
}

function pavilion(b: Brush, x: number, y: number, s: number) {
  const { grad, draw, vein, local, oval } = b;
  local(x, y, 0, s, () => {
    draw('M-131 0V-19H131V0Z', grad(-130, 0, 130, 0, '#335b56', '#5d7767', '#31534b'), gold, 2);
    draw('M-97 -147H97V-80H-97Z', grad(0, -140, 0, -80, '#d7a94dbb', '#edd48011'));
    for (const i of [-99, -64, 64, 99]) {
      draw('M' + i + ' -142v123', undefined, '#793725', 14);
      draw('M' + (i - 2) + ' -131v115', undefined, '#d79957', 3);
    }
    for (let i = -105; i <= 105; i += 21) {
      draw('M' + i + ' -19v-33', undefined, '#995333', 5);
      oval(i, -52, 4, 5, gold);
    }
    draw('M-115 -46H115 M-114 -130H114 M-114 -119H114', undefined, '#773b2a', 7);
    draw('M-115 -48H115 M-114 -132H114', undefined, '#daa756', 2);
    draw(
      'M0 -239C-36 -201 -102 -152 -167 -192Q-139 -146 -104 -135H104Q139 -146 167 -192C102 -152 36 -201 0 -239Z',
      grad(0, -234, 0, -135, '#1a3d3a', '#35615a', '#21433f', '#142c30'),
      gold,
      2.6,
    );
    for (const d of [-1, 1]) {
      for (let i = 0; i < 33; i++) {
        const f = i / 33;
        vein('#e0bd7766', 1.4, 22 * d * f, -216 + f * 12, 44 * d * f, -179 + f * 12, 105 * d * f, -138);
      }
      draw('M0 -229Q' + 79 * d + ' -158 ' + 166 * d + ' -188', undefined, '#ffc375', 2.6);
      oval(d * 136, -159, 6, 6, light);
      oval(d * 136, -126, 9, 15, red);
      draw('M' + 136 * d + ' -159v22m0 24v20', undefined, gold, 2);
    }
    draw('M0 -223V-260', undefined, '#54412c', 4);
    oval(0, -247, 6, 9, gold);
  });
}

export const earth = {
  // 师 · 旌旗、船队与江岸
  7: (b: Brush) => {
    b.sun(805, 330, 101, '#c65738');
    b.hills(412, 350, 706, 232, '#5b7360');
    b.water(396, 526, 730, 394, '#59877d');
    b.cloud(623, 329, 0.96);
    sail(b, 539, 618, 0.62);
    sail(b, 963, 584, 0.52);
    sail(b, 787, 811, 1.42);
    b.flecks(475, 697, 86, 74);
  },
  // 泰 · 一道石桥连起两岸，桥洞与水中倒影相合
  11: (b: Brush) => {
    const { c, draw, grad, vein, local } = b;
    b.sun(724, 349, 121, '#db7846');
    b.hills(332, 468, 788, 205, '#658a78');
    b.water(337, 681, 810, 226);
    const bridge = () => {
      draw(
        'M-400 0C-281 -14 -207 -243 0 -243S281 -14 400 0H183A183 183 0 0 0 -183 0Z',
        grad(0, -244, 0, 0, '#225850', '#709180', '#b49f70'),
        gold,
        3,
      );
      for (let i = 0; i < 25; i++) {
        const a = (i / 24) * PI;
        vein(
          '#ead28aab',
          1.8,
          183 * cos(a),
          -183 * sin(a),
          194 * cos(a),
          -194 * sin(a),
          208 * cos(a),
          -208 * sin(a),
        );
      }
      draw(
        'M-207 0A207 207 0 0 1 207 0M-400 -34C-281 -48 -207 -277 0 -277S281 -48 400 -34',
        undefined,
        gold,
        4,
      );
      for (let d = -1; d <= 1; d += 2)
        for (let k = 0; k < 9; k++) {
          const t = k / 9,
            f = 1 - t;
          const x = d * (621 * t * f * f + 843 * f * t * t + 400 * t * t * t),
            y = -243 * (f * f * f + 3 * t * f * f) - 42 * t * t * f;
          draw('M' + x + ' ' + y + 'v-38', undefined, '#705939', 7);
          b.oval(x, y - 39, 6, 7, gold);
        }
    };
    local(736, 679, 0, 0.91, bridge);
    local(736, 679, 0, 0.91, () => {
      c.scale(1, -0.7);
      c.globalAlpha = 0.18;
      bridge();
    });
    b.ripple(721, 713, 113);
    b.local(270, 81, -0.06, 0.405, b.cranes);
  },
  // 谦 · 低垂的稻穗
  15: (b: Brush) => {
    cliff(b, 838, 203, 503, 564, '#5f867a');
    b.cloud(733, 459, 1.7);
    b.hills(365, 516, 820, 308, '#728652');
    for (const [x, y, a, s] of [
      [544, 462, -0.1, 0.99],
      [876, 370, 0.22, 1.08],
      [690, 573, -0.19, 0.77],
    ]) {
      b.local(x, y, a, s, () => {
        b.stem('M22 434Q183 -188 -23 0Q-116 87 -97 226', 6);
        b.blade(77, 194, -1.19, 238, 30, 42);
        b.blade(40, 336, -2.47, 205, 25, -28, true);
        for (let j = 0; j < 23; j++) {
          const t = j / 23,
            u = -23 - 186 * t + 112 * t * t,
            v = 174 * t + 52 * t * t;
          for (let i = -1; i <= 1; i++) {
            const e = u + i * b.rnd(9, 39),
              f = v + b.rnd(24, 53);
            b.vein('#ac7f3e', 1.3, u, v, e - 2, f - 30, e, f);
            b.oval(e, f, 6, 14, b.grad(e - 6, f, e + 6, f, '#946324', '#ffe2a0', '#c79637'), -0.4 * i);
          }
        }
      });
    }
  },
  // 复 · 解冻之土，一芽回春
  24: (b: Brush) => {
    const { draw, grad, vein, blade } = b;
    b.sun(699, 380, 154, '#d3844f');
    b.hills(348, 581, 793, 245, '#748879');
    b.ripple(717, 762, 239);
    draw(
      'M342 812Q563 685 716 742Q842 632 1120 675V902H367Z',
      grad(0, 679, 0, 879, '#73683f', '#a98052a0', '#e3cd8900'),
    );
    draw(
      'M694 741L758 771L674 801L729 852L700 803L787 766L735 720Z',
      grad(0, 727, 0, 853, '#493820', '#c7974c00'),
    );
    b.stem('M714 739Q596 488 776 337', 14);
    blade(669, 580, -2.38, 320, 86, 35);
    blade(669, 523, -0.53, 354, 97, -62, true);
    blade(779, 335, -1.03, 164, 36, 34, true);
    b.dew(438, 365);
    for (let i = 0; i < 16; i++) {
      const x = b.rnd(422, 1018),
        y = b.rnd(733, 811);
      vein('#b79143', 1, x, y, x + 11, y - 5, x + 46, y - 1);
    }
    b.flecks(746, 730, 125, 130);
  },
  // 升 · 笋壳逐节张开，新竹拔高
  46: (b: Brush) => {
    b.hills(353, 431, 821, 394, '#677d53');
    for (const [x, y, height, r, tilt] of [
      [952, 711, 621, 52, 0.11],
      [783, 836, 581, 58, -0.15],
      [526, 876, 300, 50, 0.12],
    ]) {
      b.local(x, y, tilt, 1, () => {
        for (let i = 0; i < 6; i++) {
          const t = i / 6,
            w = r * (1 - 0.65 * t),
            v = -height * t;
          b.local(0, v, 0, 1, () => {
            const k = -height / 6;
            b.draw(
              'M-' +
                w +
                ' 0Q-' +
                w * 0.72 +
                ' ' +
                k / 2 +
                ' -' +
                w * 0.91 +
                ' ' +
                k +
                'h' +
                1.82 * w +
                'Q' +
                w * 0.72 +
                ' ' +
                k / 2 +
                ' ' +
                w +
                ' 0Z',
              b.grad(-w, 0, w, 0, '#325342', '#6e8542', '#bbbc56', '#45643f'),
              '#584f2d',
            );
            for (let j = -9; j <= 9; j++)
              b.vein(
                j % 2 ? '#e4bc6764' : '#27372753',
                1.3,
                (w * j) / 10,
                0,
                (w * j) / 14,
                k * 0.55,
                (w * j) / 11,
                k,
              );
            b.oval(0, -3, w * 1.08, 9, '#706a35');
            b.vein('#dcc376', 4, -w, -7, 0, 0, w, -7);
            if (i === 0 || i === 1) {
              const d = i ? -1 : 1;
              b.draw(
                'M-' +
                  w +
                  ' 0Q' +
                  -w * 0.7 +
                  ' -55 ' +
                  d * 90 +
                  ' -183Q' +
                  w * 1.12 +
                  ' -67 ' +
                  w +
                  ' 0Z',
                b.grad(-w, 0, w, -32, '#6d5234', '#cda647', '#967236'),
                gold,
              );
              for (let j = -4; j <= 4; j++)
                b.vein('#f2c2838c', 1, (w * j) / 5, -8, (w * j) / 6, -57, d * 83, -171);
            }
          });
        }
        b.blade(0, -height, -1.39, 72, 11, 8, true);
        for (let j = 2; j < 6; j++) {
          const d = j % 2 ? 1 : -1,
            t = (-height * j) / 6;
          b.stem('M0 ' + t + 'q' + d * 62 + ' -56 ' + d * 132 + ' -36', 4);
          for (let k = 0; k < 3; k++)
            b.blade(
              d * (78 + 27 * k),
              t - 39,
              (d === 1 ? 0 : PI) + d * (k - 1) * 0.46,
              110 + 19 * k,
              19,
              -22 * d,
              k === 1,
            );
        }
      });
    }
    for (const [x, y] of [
      [952, 711],
      [783, 836],
      [526, 876],
    ]) {
      b.oval(x, y, 112, 19, b.grad(x, y - 19, x, y + 19, '#b8a15500', '#687749a3', '#96723800'));
      for (let j = 0; j < 32; j++) {
        const u = x + b.rnd(-87, 90),
          v = y + b.rnd(0, 12);
        b.oval(u, v, b.rnd(1, 12), b.rnd(1, 4), j % 3 ? '#56632fa4' : '#b4934f95');
        if (j % 4 === 0)
          b.blade(u, v, b.rnd(-2.88, -0.36), b.rnd(45, 135), b.rnd(6, 14), b.rnd(-19, 26), j % 3 === 0);
      }
    }
    b.flecks(650, 823, 191, 144);
  },
  // 明夷 · 残阳落入远山，倦鸟低飞
  36: (b: Brush) => {
    b.sun(707, 545, 240, '#bc3627');
    b.cloud(858, 322, 1.26);
    b.hills(315, 309, 893, 402, '#b78050');
    b.draw(
      'M320 756Q409 523 546 548Q745 633 883 512T1130 458V909H324Z',
      b.grad(589, 493, 608, 863, '#333e44', '#43524d', '#415c5200'),
      '#ae935f71',
    );
    b.hills(365, 501, 785, 387, '#33433e');
    b.flecks(687, 537, 100, 180);
    swallow(b, 822, 459, 0.95, -0.38);
    swallow(b, 689, 390, 0.59, -0.25);
    swallow(b, 526, 377, 0.31, -0.33);
    b.local(579, 441, 0, 0.47, b.reeds);
  },
  // 临 · 岸上亭台俯瞰游鱼
  19: (b: Brush) => {
    b.hills(350, 242, 793, 356, '#658176');
    b.water(364, 490, 780, 451);
    b.cloud(574, 438, 1.2);
    ledge(b, 626, 523, 472);
    pavilion(b, 859, 507, 1.27);
    b.local(174, 426, 0.06, 0.54, b.koi);
    b.ripple(931, 746, 91);
    b.local(770, 649, -0.1, 0.32, b.lotus);
  },
  // 大畜 · 山门高耸，细路盘入云间
  26: (b: Brush) => {
    b.sun(691, 279, 118, '#e19d47');
    b.hills(371, 280, 746, 293, '#a5946a');
    cliff(b, 520, 303, 288, 582, '#437365', 0.02);
    cliff(b, 903, 175, 393, 770, '#2c5c5b', 0.13);
    b.cloud(585, 483, 1.22);
    b.hills(365, 563, 808, 344, '#476854');
    const trail = 'M469 883C888 814 984 801 684 758S884 678 806 626Q749 594 717 557';
    b.draw(trail, undefined, '#84714a', 22);
    b.draw(trail, undefined, b.grad(641, 899, 755, 550, '#e8bf6d', '#efe9b7', '#b5934f'), 15);
    pavilion(b, 712, 566, 0.54);
    b.local(474, 92, 0.06, 0.62, b.pine);
    b.flecks(653, 746, 247, 155);
  },
  // 剥 · 断岩层层风化，石屑下落，枝头余叶
  23: (b: Brush) => {
    b.sun(551, 363, 118, '#ad693e');
    b.hills(343, 549, 806, 361, '#727754');
    cliff(b, 856, 282, 432, 643, '#745946', -0.16);
    for (let j = 0; j < 13; j++) {
      const v = 308 + j * 33,
        u = 770 - j * 8 + b.rnd(-25, 17),
        w = b.rnd(182, 215) + 15 * j;
      b.local(u, v, -0.04, 1, () => {
        b.draw(
          'M0 0l12 19 -5 18Q64 34 ' + w + ' 0L' + (w - 17) + ' -26Z',
          b.grad(0, 0, w, -13, '#846042', '#b69564', '#805a39a3', '#93714300'),
        );
        for (let k = 0; k < 7; k++)
          b.vein(
            k % 3 ? '#352e2982' : '#eecf898e',
            b.rnd(0.6, 2.6),
            9,
            k * 5,
            46,
            k * 5 - 5,
            w * 0.67,
            k * 5 - 20,
          );
      });
      const x = u - b.rnd(15, 106);
      b.local(x, v + 63, b.rnd(0, 2.2), b.rnd(0.35, 1.33), () => {
        b.draw('M-11 -5L7 -13L19 5L9 14L-12 9Z', b.grad(-12, 7, 9, -9, '#5d4032', '#d4a75e'), gold);
      });
    }
    b.local(546, 94, -0.06, 0.48, b.maple);
    b.flecks(612, 704, 197, 162);
  },
  // 颐 · 山果初熟，飞鸟觅食
  27: (b: Brush) => {
    b.hills(338, 281, 730, 570, '#567c63');
    b.draw(
      'M1112 122L879 337L763 354L577 540L411 599L581 556L778 397L907 366L1102 231Z',
      b.grad(741, 371, 815, 446, '#3d3228', '#977342', '#57422a'),
      gold,
    );
    for (const [x, y, a] of [
      [997, 285, -1],
      [875, 359, 2.1],
      [719, 427, 2.41],
      [561, 550, 1.51],
    ]) {
      b.local(x, y, 0, 1, () => {
        b.blade(0, 0, a + 1.2, 173, 54, 15);
        b.blade(0, 0, a, 154, 47, 24, true);
      });
    }
    for (const [x, y, u, v, r] of [
      [899, 346, 949, 459, 54],
      [788, 369, 810, 622, 89],
      [790, 374, 672, 617, 72],
      [578, 548, 518, 748, 81],
      [807, 382, 940, 685, 69],
    ]) {
      b.stem('M' + x + ' ' + y + 'Q' + (u - 23) + ' ' + (v - r - 46) + ' ' + u + ' ' + v, 6);
      twigFruit(b, u, v, r);
    }
    b.local(628, 288, 0.35, 0.9, () => {
      b.c.scale(-1, 1);
      swallow(b, 0, 0, 1);
    });
    b.flecks(673, 773, 98, 102);
  },
  // 蒙 · 山脚清泉穿石而出
  4: (b: Brush) => {
    b.hills(321, 233, 815, 409);
    cliff(b, 821, 259, 382, 605, '#284e48');
    cliff(b, 595, 379, 253, 509, '#437360', 0.06);
    b.water(395, 735, 745, 200);
    const path = b.draw(
      'M748 361C759 470 656 516 681 619Q703 726 552 808L811 812Q779 751 800 619Q757 526 786 361Z',
      b.grad(750, 361, 750, 825, '#93ab9b', '#e9f8e6', '#81b9ae', '#ecf3d6'),
      '#d6c58b',
    );
    b.c.save();
    b.c.clip(path);
    for (let i = 0; i < 84; i++) {
      const x = b.rnd(677, 782);
      b.vein(i % 3 ? '#f9fffca8' : '#4a999b64', b.rnd(0.5, 4), x + 62, 338, x - 93, 536, x + 19, 695);
      b.vein('#fffcec9a', b.rnd(1, 5), x + 23, 630, x + 17, 742, x + b.rnd(-127, 40), 817);
    }
    b.c.restore();
    b.ripple(690, 809, 176);
    for (let i = 0; i < 139; i++)
      b.oval(b.rnd(562, 825), b.rnd(782, 826), b.rnd(2, 11), b.rnd(1, 6), '#fff8e78c');
    b.local(486, 14, 0.03, 0.57, b.pine);
    b.cloud(631, 394, 1.3);
    b.flecks(712, 659, 87, 72);
  },
  // 贲 · 暮山三盏灯，灯火映秋叶
  22: (b: Brush) => {
    const { draw, grad, vein, oval, local } = b;
    cliff(b, 826, 212, 430, 638, '#405852', 0.03);
    b.hills(310, 389, 800, 503, '#6c7052');
    const lamp = (x: number, y: number, s: number) => {
      local(x, y, 0, s, () => {
        const g = b.c.createRadialGradient(0, 0, 11, 0, 0, 224);
        g.addColorStop(0, '#ffc740de');
        g.addColorStop(0.5, '#f9be627a');
        g.addColorStop(1, '#f6843100');
        oval(0, 0, 224, 224, g);
        draw('M0 -104V-370', undefined, '#804729', 3);
        oval(
          0,
          0,
          118,
          103,
          grad(-112, 0, 105, 0, '#7a251c', '#e06227', '#ffb43a', '#c3421d', '#792318'),
        );
        for (let i = -3; i <= 3; i++) {
          vein('#ffe29a9c', 2, i * 14, -96, i * 65, 0, i * 14, 96);
        }
        for (const d of [-1, 1]) {
          local(0, d * 94, 0, 1, () => {
            draw('M-48 -12H48V12H-48Z', grad(-48, 0, 48, 0, '#693722', '#ffd679', '#714426'), '#834d24');
            draw('M-48 -7H48M-48 7H48', undefined, '#ffe58e', 2);
          });
        }
        draw('M0 104V154', undefined, gold, 4);
        oval(0, 126, 13, 13, '#c34623');
        oval(-4, 120, 5, 2, light);
        for (let i = -8; i <= 8; i++)
          vein(i % 3 ? red : gold, 2.5, i * 0.67, 145, i * 1.6, 184, i * 1.9 + 17, 214 + b.rnd(-6, 5));
        for (let i = 0; i < 8; i++)
          local(0, 0, (i * PI) / 4, 0.84, () => {
            draw('M0 0Q-26 -24 0 -51Q27 -24 0 0', undefined, '#ffec9ece', 2);
          });
      });
    };
    b.stem('M1120 165Q890 306 571 201L474 225', 12);
    lamp(954, 481, 0.72);
    lamp(574, 466, 0.68);
    lamp(765, 652, 1.17);
    b.local(395, 33, -0.06, 0.68, b.maple);
    b.flecks(582, 678, 198, 146);
  },
  // 蛊 · 朽木、风痕与一枝新叶
  18: (b: Brush) => {
    const { draw, grad, vein, oval, local } = b;
    cliff(b, 893, 237, 405, 578, '#687969');
    b.cloud(648, 334, 1.13);
    for (let i = 0; i < 9; i++)
      local(0, i * 9, 0, 1, () => {
        draw(
          'M362 507C517 585 673 345 750 466Q784 525 730 527Q695 521 708 492',
          undefined,
          i % 2 ? '#96782e82' : '#fffcdb93',
          1.9,
        );
      });
    const log = draw(
      'M1052 890Q761 837 741 711L554 648L422 700L505 627L451 556L577 620Q811 670 836 473L952 360L937 462L909 470Q802 761 1120 795Z',
      grad(826, 489, 750, 763, '#362d23', '#926641', '#4f412d', '#987647'),
      '#6d5432',
      3,
    );
    b.c.save();
    b.c.clip(log);
    for (let i = 0; i < 120; i++) {
      const x = b.rnd(754, 954);
      vein(i % 3 ? '#392e24ae' : '#f2c78899', b.rnd(0.7, 3.3), x + 39, 391, x - 232, 739, x + 237, 891);
      vein(
        i % 4 ? '#44331e91' : '#ecd6a2a6',
        1.4,
        399,
        533 + i * 1.8,
        614,
        700 + i * 0.48,
        781,
        600 + i * 0.93,
      );
    }
    b.c.restore();
    local(789, 679, 0.24, 1, () => {
      for (let i = 0; i < 8; i++) oval(0, 0, 53 - 4 * i, 84 - 6 * i, i % 2 ? '#6d472d' : '#a07d42');
      oval(-3, 4, 24, 49, '#35261e');
      for (let i = 0; i < 24; i++) oval(b.rnd(-55, 52), b.rnd(61, 85), b.rnd(3, 12), 4, '#617732ce');
    });
    b.stem('M562 627Q464 498 547 381Q652 272 596 189', 10);
    for (const [x, y, a, s] of [
      [563, 364, -0.28, 160],
      [539, 393, -2.28, 157],
      [514, 477, -2.86, 187],
      [519, 538, -0.68, 191],
      [608, 265, -2.62, 161],
      [597, 204, -0.58, 131],
    ]) {
      b.blade(x, y, a, s, 38, 21, true);
    }
    for (const [x, y, a, s] of [
      [758, 346, 0.38, 0.85],
      [645, 233, -0.36, 0.52],
    ]) {
      local(x, y, a, s, () => {
        for (const d of [1, -1]) {
          b.c.save();
          b.c.scale(d, 1);
          draw(
            'M0 0C-66 -159 -109 -36 -39 -16Q-78 54 -18 52Z',
            grad(-68, -26, -6, 12, '#233438', '#c9963a', '#f9efa5', '#976233'),
            gold,
            2,
          );
          oval(-51, -44, 9, 13, '#293b35', -0.65);
          for (let i = 0; i < 8; i++) vein('#894a1dd6', 1, 0, 0, -19, -21, -65 + i * 4, -56 + i * 6);
          vein('#433825', 1.3, 0, -5, -6, -26, -13, -30);
          b.c.restore();
        }
        oval(0, 4, 5, 23, '#362f20');
      });
    }
    b.flecks(611, 650, 97, 137);
  },
  // 损 · 取水一瓢，数滴还泽
  41: (b: Brush) => {
    const { local, draw, grad, oval, vein } = b;
    b.sun(577, 359, 107, '#ce8645');
    b.hills(339, 195, 801, 426, '#547961');
    b.water(325, 618, 804, 340, '#35726a');
    b.cloud(925, 318, 0.96);
    local(645, 546, -0.42, 1, () => {
      draw(
        'M89 -24L508 -81Q553 -77 510 -44L104 1Z',
        grad(223, -58, 244, 9, '#614420', '#cba45d', '#8f7331', '#5c3f1f'),
        gold,
        2,
      );
      for (let i = 0; i < 7; i++)
        vein('#e2cc85b8', 1, 143, -9 - i * 3, 219, -21 - i * 4, 517, -53 - i * 4);
      draw(
        'M-151 -13Q-121 116 6 142Q104 135 146 -14Z',
        grad(-162, 14, 115, 92, '#694022', '#bc833e', '#efcb81', '#b77e3c', '#694224'),
        gold,
        3,
      );
      for (let i = -12; i <= 12; i++) {
        vein('#8a4c235a', 1.5, i * 11, 14, i * 7, 87 - i * i * 0.15, i * 3, 130 - i * i * 0.1);
      }
      oval(-3, -14, 151, 60, grad(-30, -62, -13, 28, '#75452b', '#fdcc70', '#9c6831'));
      oval(-4, -16, 140, 50, grad(-3, -62, 8, 23, '#512d19', '#88512e', '#c38e50'));
      draw(
        'M-137 -3Q-127 -49 -76 -51Q-12 -42 67 26Q-56 51 -137 -3',
        grad(-105, -44, -50, 47, '#285f53', '#698e74', '#d5e2bd'),
        '#f8dd98',
        1.5,
      );
      vein('#fff1c7', 3, -114, -9, -82, 13, -32, 15);
      b.flecks(67, 61, 48, 63);
    });
    local(510, 599, -0.11, 0.82, () => b.dew(0, 0));
    local(511, 689, -0.12, 0.59, () => b.dew(0, 0));
    b.ripple(511, 769, 75);
    for (let i = 0; i < 22; i++) {
      const a = b.rnd(0, PI * 2),
        r = b.rnd(2, 37);
      oval(510 + r * cos(a), 765 + 0.45 * r * sin(a), b.rnd(2, 7), b.rnd(0.8, 3), '#fffaffcf');
    }
    local(801, 444, 0, 0.47, b.lotus);
  },
} satisfies Record<number, (b: Brush) => void>;
