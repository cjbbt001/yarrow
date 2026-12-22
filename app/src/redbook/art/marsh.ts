import type { Brush } from './brush';

const gold = '#c09951',
  silk = '#fff8de',
  ink = '#183d40',
  red = '#a03b2d';
const { sin, cos, PI } = Math;

// The ridge lines follow the fall of the rock, with touches of moss on the sunlit edge.
function cliff(b: Brush, x: number, y: number, w: number, h: number, shade = '#38766c') {
  const { local, c, grad, draw, rnd, oval, vein } = b;
  local(x, y, 0, 1, () => {
    c.scale(w / 300, h / 500);
    const shape = draw(
      'M-150 500Q-127 461 -118 380L-106 307L-87 271L-77 195L-52 168L-45 92L-25 57L-13 17L8 0L34 24L48 78L60 90L71 198L92 225L98 280L120 324L126 393L150 500Z',
      grad(-40, 9, 10, 502, shade, shade + 'c8', shade + '00'),
    );
    c.save();
    c.clip(shape);
    draw(
      'M8 0 L12 60L-5 113L15 138L25 274L67 343L88 500H155V-5Z',
      grad(34, 11, 34, 464, '#153e48a6', '#28555100'),
    );
    for (let i = 0; i < 105; i++) {
      const u = rnd(-132, 125),
        v = rnd(0, 424),
        s = rnd(37, 224);
      vein(
        i % 4 ? '#fff2af39' : '#112e3d55',
        rnd(0.5, 3),
        u,
        v,
        u + 12,
        v + s * 0.65,
        u + u * 0.36,
        v + s,
      );
    }
    for (let i = 0; i < 280; i++) {
      const a = rnd(0, 500);
      oval(rnd(-115, 129), a, rnd(1, 3), rnd(0.6, 2), i % 3 ? '#123b364f' : '#f8ce795e');
    }
    c.restore();
    b.line(grad(0, 0, 0, 470, gold, '#b78b3d00'), 1.7, shape);
    for (const [u, v] of [
      [-10, 12],
      [-53, 161],
      [-77, 200],
      [63, 117],
      [90, 238],
    ])
      for (let i = 0; i < 18; i++)
        oval(
          u + rnd(-16, 17),
          v + rnd(-7, 11),
          rnd(2, 7),
          rnd(1, 3),
          i % 4 ? '#264e41' : '#d6b365',
          -0.35,
        );
  });
}

function swallow(b: Brush, x: number, y: number, a: number, s: number) {
  const { draw, oval, grad, local, vein, c } = b;
  local(x, y, a, s, () => {
    draw(
      'M-48 0Q-35 -76 76 -153Q19 -53 56 12L152 68L45 32L138 127L21 53Q-45 59 -68 21L-110 14L-85 8Q-81 -21 -48 0',
      grad(-33, -58, 59, 57, '#1b3543', '#27565b', '#0e2934'),
      gold,
      1.6,
    );
    for (let j = 0; j < 9; j++)
      vein('#dfca916b', 1, -33 + j * 7, -6, 7 + j * 2, -73, 71 - j * 5, -144 + j * 9);
    draw('M-83 18Q-52 20 -29 8L37 42Q-30 71 -83 18', silk);
    draw('M-84 17Q-64 12 -42 8L-55 39Q-81 32 -84 17', '#aa402e');
    oval(-71, 6, 5, 5, gold);
    oval(-71, 6, 3.5, 3.5, '#12262d');
    const wing = draw(
      'M-29 1C-15 -27 67 -44 189 -20Q101 -15 47 28Q-2 44 -29 1',
      grad(40, -31, 44, 39, '#133342', '#2f6164', '#132938'),
      gold,
      1.5,
    );
    c.save();
    c.clip(wing);
    for (let j = 0; j < 19; j++)
      vein('#f4d69077', 0.95, -11 + j * 0.5, 15, 37 + j * 3, -39 + j * 2, 190, -22 + j * 1.3);
    c.restore();
  });
}

// Curling breakers with separately drawn foam tips and silk-thin contour lines.
function breaker(b: Brush, x: number, y: number, s: number) {
  const { c, draw, grad, oval, rnd, local } = b;
  local(x, y, 0, s, () => {
    const d = 'M0 375C265 362 171 2 440 0Q518 -3 555 84C403 6 364 276 670 350Q382 445 0 375';
    const p = draw(d, grad(280, 3, 303, 413, '#78b8ac', '#246c6f', '#1a464f', '#87ac9377'), gold, 1.6);
    c.save();
    c.clip(p);
    for (let j = 0; j < 42; j++) {
      const u = j * 7;
      draw(
        `M${u} 420 C${220 + u * 1.4} 308 ${184 + u} ${12 + u * 0.45} 543 46`,
        undefined,
        j % 5 ? '#c9e2c16b' : '#f4cc7f',
        rnd(0.65, 2.3),
      );
      draw(`M468 62 Q${285 - u} 291 ${745 - u} 386`, undefined, '#ffe8ba44', 1);
    }
    c.restore();
    for (let i = 0; i < 34; i++) {
      const t = i / 34,
        a = t * 2.46 + 0.09;
      const px = 414 - 148 * cos(a),
        py = 171 - 173 * sin(a);
      local(px, py, a - 1.64, rnd(0.43, 1.06), () => {
        draw('M-14 21Q-8 -18 17 -9Q33 -21 51 8Q31 -1 27 14Q16 24 12 9Q1 0 -14 21', silk, '#bc9657', 1.2);
        oval(24, rnd(-83, -21), rnd(2, 6), rnd(3, 8), silk, 0.5);
      });
    }
    b.flecks(464, -12, 137, 92);
  });
}

function sail(b: Brush, x: number, y: number, s: number, color: string) {
  const { local, draw, grad, vein, ripple } = b;
  ripple(x, y, 87 * s);
  local(x, y, 0, s, () => {
    draw(
      'M-149 -40Q-9 -10 145 -52L105 -3Q0 11 -109 -6Z',
      grad(0, -40, 0, 6, '#885534', '#302c27'),
      gold,
      2.4,
    );
    vein('#e7ba77', 2, -130, -24, -8, 2, 124, -32);
    b.stem('M1 -28L-8 -281 M70 -26L62 -209', 5);
    for (const [x0, y0, scale] of [
      [62, -198, 0.68],
      [-9, -265, 1],
    ])
      local(x0, y0, 0, scale, () => {
        draw(
          'M0 0Q-166 63 -105 227L46 195Q2 122 0 0',
          grad(-126, 92, 36, 86, color, '#f5c787', color),
          '#674032',
          1.5,
        );
        for (let j = 1; j < 11; j++) {
          const t = j / 11;
          vein(
            '#754328',
            2,
            -332 * t + 227 * t * t,
            126 * t + 101 * t * t,
            -45,
            180 * t,
            4 * t + 42 * t * t,
            244 * t - 49 * t * t,
          );
        }
        draw('M0 -11Q38 -39 84 -18Q34 -22 0 -2', red, gold);
      });
    for (let i = 0; i < 5; i++)
      vein(color + '66', 3, -70 + i * 8, 15 + i * 7, 0, 3 + i * 8, 77 - i * 6, 14 + i * 7);
  });
}

function willow(b: Brush, x: number, y: number, s: number) {
  const { local, vein, rnd, blade } = b;
  local(x, y, 0, s, () => {
    for (let i = 0; i < 6; i++) {
      const u = i * 42,
        h = rnd(214, 420),
        bend = rnd(35, 119);
      vein('#6f642f', 2.2, u, 0, u - bend, h * 0.45, u - 68, h);
      for (let j = 0; j < 16; j++) {
        const t = j / 16,
          px = u - 2 * t * (1 - t) * bend - 68 * t * t,
          py = h * (0.9 * t + 0.1 * t * t);
        blade(
          px,
          py,
          j % 2 ? 2.2 : 1.38,
          rnd(43, 94) * (1 - t * 0.4),
          rnd(7, 13),
          rnd(2, 23),
          i % 3 === 0,
        );
      }
    }
  });
}

// Body follows a single arched spine. Each scale is brushed against the previous row.
function carp(b: Brush, x: number, y: number, a: number, s: number, hue: string) {
  const { c, local, draw, grad, oval, vein } = b;
  local(x, y, a, s, () => {
    const fin = grad(273, 20, 457, 94, hue, hue + '9d', '#fff3c48b');
    draw(
      'M303 22 C370 71 447 5 487 48 Q421 53 405 102Q446 121 448 208Q412 140 326 124Z',
      fin,
      gold,
      1.8,
    );
    for (let j = 0; j < 16; j++) {
      vein(hue + '99', 1, 325, 67, 393, 63 + j * 4, 469 - j * 4, 40 + j * 4);
      vein(hue + '99', 1, 333, 72, 343 + j * 3, 103, 440 - j * 3, 191 - j * 4);
    }
    draw(
      'M78 -60Q141 -170 273 -72L207 -32M68 32 Q113 161 192 111L138 28',
      grad(95, -120, 116, 107, hue, '#e7ab55', hue),
      gold,
    );
    const p = draw(
      'M0 0 C16 -77 205 -143 289 -21 Q343 62 382 94 C263 100 207 18 149 46 Q27 94 0 0',
      grad(117, -84, 113, 78, hue, hue, '#eca74a', silk),
      gold,
      2,
    );
    c.save();
    c.clip(p);
    for (let j = 0; j < 15; j++)
      for (let k = -5; k < 7; k++) {
        const px = 85 + j * 17,
          py = 20 * k + (j % 2) * 10 + 5 * j;
        vein('#ffdfa4c7', 1.7, px, py, px + 22, py + 10, px, py + 20);
        oval(px + 3, py + 8, 4, 2, '#fff4c056', 0.34);
      }
    c.restore();
    draw('M103 0 Q154 -3 213 80Q138 87 103 0', grad(108, 0, 207, 71, hue, '#f5bd6fdd'), gold);
    for (let j = 0; j < 9; j++) vein('#ffe0a285', 1, 110, 7, 135, 26 + j * 5, 195 - j * 4, 76);
    vein('#ffe3a3', 2, 83, -49, 119, 12, 68, 48);
    oval(41, -16, 14, 14, '#f9d097');
    oval(40, -16, 10, 10, ink);
    oval(36, -20, 3, 3, silk);
    draw('M6 -5 Q-54 -39 -59 0 M6 7Q-16 24 -47 9', undefined, '#963b23', 1.5);
  });
}

function duck(b: Brush, x: number, y: number, s: number, male: boolean) {
  const { local, c, oval, draw, grad, vein, ripple } = b;
  ripple(x, y + 62 * s, 140 * s);
  local(x, y, 0, s, () => {
    if (!male) c.scale(-1, 1);
    const tone = male ? '#be5530' : '#866849';
    draw('M46 2 Q169 -12 209 -45 Q174 22 101 44', ink, gold, 2);
    draw(
      'M-129 -36C-161 -152 -47 -171 -6 -80 L-23 -41C73 -50 137 -18 187 13Q64 91 -71 64Q-159 44 -129 -36',
      grad(-32, -78, -23, 66, tone, male ? '#56383b' : '#927054', '#f2dcaf', silk),
      gold,
      1.8,
    );
    draw('M-126 -95L-192 -76Q-156 -64 -119 -73', tone, gold);
    draw(
      'M-131 -102 Q-99 -181 13 -84 Q-47 -104 -72 -85L-128 -84',
      grad(-79, -142, -49, -78, ink, male ? '#297970' : '#76624d'),
      gold,
    );
    draw('M-124 -94Q-96 -117 -17 -101Q-71 -98 -96 -65L-128 -73', silk);
    oval(-100, -91, 10, 10, ink);
    oval(-103, -95, 3, 3, silk);
    for (let j = 0; j < 15; j++)
      vein(
        male ? '#edb454' : '#af8653',
        2,
        -97,
        -62 + j * 2,
        -42,
        -65 + j * 4,
        -10 + j * 2,
        -90 + j * 2,
      );
    for (let j = 0; j < 9; j++)
      draw(
        `M-53 ${j * 4}Q54 ${-105 + j * 9} ${161 - j * 4} ${12 + j * 3} Q44 ${-63 + j * 11} -53 ${j * 4}`,
        j % 2 ? ink : '#53736a',
        '#ebce8e',
      );
    if (male) {
      draw(
        'M34 6Q70 -32 67 -146 Q186 -94 109 -13 Q83 16 34 6',
        grad(72, -121, 94, 4, '#a53c25', '#ed9d3d', '#b94824'),
        gold,
        2,
      );
      for (let j = 0; j < 17; j++) vein('#ffe6ab99', 1, 49 + j, -1, 133 + j, -65, 71 + j, -140 + j * 2);
    }
  });
}

export const marsh = {
  // 夬 · The high lake breaks over the clouds.
  43: (b: Brush) => {
    b.sun(617, 347, 154, '#c86137');
    b.cloud(531, 388, 1.34);
    b.cloud(925, 188, 0.76);
    swallow(b, 908, 296, 0.23, 0.33);
    swallow(b, 806, 229, 0.21, 0.19);
    b.water(385, 687, 736, 207);
    breaker(b, 309, 405, 1.07);
    breaker(b, 647, 674, 0.57);
    b.ripple(661, 838, 169);
  },
  // 萃 · Sails meeting at the sand bar.
  45: (b: Brush) => {
    b.sun(859, 314, 103, '#c96a42');
    b.hills(383, 307, 738, 287);
    b.water(344, 491, 782, 369);
    b.local(614, 279, 0, 0.44, b.reeds);
    sail(b, 555, 596, 0.61, '#9c6d3b');
    sail(b, 947, 675, 0.84, '#53695a');
    sail(b, 711, 796, 1.6, '#ad4025');
    b.flecks(525, 738, 94, 79);
  },
  // 大过 · Ancient willow bows over a swollen lake.
  28: (b: Brush) => {
    b.sun(554, 588, 131, '#e0ad54');
    b.hills(384, 488, 748, 247, '#497772');
    b.water(336, 649, 796, 254);
    b.draw(
      'M1120 784Q955 553 877 326L783 263Q650 221 450 333Q621 178 792 207L932 276L990 413L1121 511Z',
      b.grad(742, 245, 918, 548, '#59462e', '#856b44', '#3e4331'),
      gold,
      3,
    );
    for (let j = 0; j < 20; j++)
      b.draw(
        `M1110 ${527 + j * 10} Q955 438 ${922 - j * 2} 298 Q717 ${155 + j * 3} 503 297`,
        undefined,
        j % 2 ? '#ebca7577' : '#3f281b77',
        1.7,
      );
    willow(b, 491, 299, 0.69);
    willow(b, 674, 227, 1.04);
    b.ripple(879, 773, 164);
    for (let j = 0; j < 13; j++)
      b.blade(b.rnd(530, 1026), b.rnd(703, 862), b.rnd(-0.33, 0.29), b.rnd(32, 74), 12, 4, true);
  },
  // 咸 · Two swallows over a still mountain lake.
  31: (b: Brush) => {
    b.sun(721, 339, 124, '#db9b59');
    b.hills(378, 350, 716, 316);
    cliff(b, 932, 269, 301, 473);
    cliff(b, 497, 509, 295, 294, '#6b9278');
    b.water(359, 697, 740, 167);
    b.ripple(728, 778, 149);
    swallow(b, 834, 435, -0.2, 1.05);
    b.local(598, 505, 0, 0.94, () => {
      b.c.scale(-1, 1);
      swallow(b, 0, 0, 0.31, 1);
    });
    b.cloud(955, 640, 0.83);
  },
  // 革 · Vermilion carp breaking through the water.
  49: (b: Brush) => {
    b.sun(712, 439, 230, '#c44725');
    b.cloud(903, 312, 1.17);
    b.water(348, 685, 790, 177);
    breaker(b, 621, 520, 0.76);
    carp(b, 594, 303, 1.29, 1.24, '#ad2817');
    breaker(b, 326, 639, 0.59);
    b.flecks(516, 282, 138, 195);
    b.ripple(680, 819, 213);
  },
  // 困 · A solitary seed head above the last pool of water.
  47: (b: Brush) => {
    b.sun(914, 339, 109, '#d2994c');
    b.hills(441, 527, 672, 234, '#708570');
    b.ripple(849, 804, 145);
    b.stem('M868 839 Q898 430 651 421', 16);
    b.local(639, 417, -0.39, 1.15, () => {
      b.draw(
        'M-156 -78Q-130 9 0 42Q138 9 156 -78',
        b.grad(-152, -8, 143, -29, '#5e4e26', '#b89843', '#7d7438', '#394f39'),
        gold,
        2,
      );
      for (let j = -14; j < 15; j++) b.vein('#f4df957e', 1.6, 0, 40, j * 9, 1, j * 11, -77);
      b.oval(0, -77, 157, 64, b.grad(-137, -97, 116, -38, '#6e783b', '#b8a558', '#7b7134'));
      for (let j = 0; j < 22; j++) {
        const a = j * 2.4,
          d = Math.sqrt(j) * 28,
          x = cos(a) * d,
          y = -77 + sin(a) * d * 0.38;
        b.oval(x, y, 19, 11, '#dbbd6e');
        b.oval(x, y, 16, 9, ink);
        if (j % 3) b.oval(x, y - 4, 13, 11, b.grad(x, y - 13, x, y + 3, '#e8d293', '#59633a'));
      }
    });
    b.stem('M967 867Q937 586 510 640', 9);
    for (let j = 0; j < 13; j++)
      b.blade(515 + j * 34, 640 + j * j * 0.37, 2.46 - j * 0.13, 110 + 37 * sin(j), 37, 32, j % 3 === 0);
    b.flecks(590, 491, 142, 146);
  },
  // 随 · Carp following the same current.
  17: (b: Brush) => {
    b.water(403, 295, 679, 519);
    b.ripple(631, 384, 170);
    b.ripple(756, 754, 196);
    carp(b, 480, 367, -0.39, 0.96, '#b14627');
    for (const [x, y, a, s] of [
      [875, 466, 1.1, 0.58],
      [653, 514, 0.77, 0.46],
      [556, 618, 1.05, 0.43],
      [838, 676, 1.39, 0.39],
      [685, 750, 0.48, 0.26],
    ])
      carp(b, x, y, a, s, s > 0.46 ? '#236361' : '#c44f26');
    for (let i = 0; i < 15; i++)
      b.oval(b.rnd(414, 991), b.rnd(389, 812), b.rnd(9, 18), 4, '#c98847bb', b.rnd(-1, 1));
  },

  // 大壮 · Gilded lightning between green escarpments.
  34: (b: Brush) => {
    b.oval(742, 524, 339, 339, b.grad(0, 174, 0, 832, '#173844', '#32615e', '#d7b76744'));
    b.sun(711, 615, 151, '#e89c43');
    b.hills(332, 494, 814, 389);
    cliff(b, 483, 399, 324, 478);
    cliff(b, 974, 333, 362, 555, '#215452');
    for (const [x, y, s] of [
      [782, 234, 1.85],
      [574, 310, 1.29],
      [902, 342, 1.26],
      [602, 722, 1.27],
      [923, 807, 1.41],
    ])
      b.cloud(x, y, s);
    const bolt = 'M861 202L706 373L756 364L618 510L669 485L590 620L726 456L671 467L808 335L755 341Z';
    b.draw(bolt, undefined, '#ffdc8642', 19);
    b.draw(bolt, '#fff8d6', '#e6aa47', 2);
    b.draw(
      'M707 457L766 470L781 502L831 529L782 512L760 479Z M772 330L704 312L683 267L711 305Z',
      silk,
      gold,
    );
    b.flecks(722, 410, 217, 213);
  },
  // 豫 · A festival drum with a pair of silk-tied beaters.
  16: (b: Brush) => {
    b.hills(339, 526, 793, 378, '#647c55');
    b.cloud(539, 283, 1.49);
    b.cloud(933, 394, 1.1);
    b.local(743, 555, -0.28, 1, () => {
      for (const s of [-1, 1]) {
        b.local(0, 0, 0, 1, () => {
          b.c.scale(s, 1);
          b.draw(
            'M151 95Q352 158 293 343Q292 236 207 239Q146 223 111 139',
            b.grad(173, 119, 263, 293, red, '#da7744', red),
            gold,
            2,
          );
          b.vein('#edca77', 2, 175, 122, 263, 154, 288, 282);
        });
      }
      b.oval(41, 45, 245, 242, b.grad(-186, 0, 263, 28, '#7b271c', '#db6e39', '#762819'));
      for (const [r, color] of [
        [242, gold],
        [238, red],
        [212, gold],
        [207, '#633423'],
        [203, '#f3ddb1'],
        [166, gold],
        [163, ink],
      ] as const)
        b.oval(0, 0, r, r, color);
      for (let j = 0; j < 48; j++)
        b.local(0, 0, (j * PI) / 24, 1, () => {
          b.oval(0, -225, 7, 7, '#76371d');
          b.oval(0, -227, 5, 5, '#f8d687');
          b.draw('M-10 -185L0 -201L10 -185L0 -169Z', gold);
        });
      for (let j = 0; j < 12; j++)
        b.local(0, 0, (j * PI) / 6, 1, () => {
          b.draw(
            'M0 -31Q-62 -112 0 -158Q76 -122 0 -31',
            b.grad(0, -34, 0, -155, '#305c55', '#80a891'),
            gold,
            2,
          );
          b.draw('M0 -45Q37 -85 14 -109Q-7 -135 -12 -111Q-17 -91 -1 -102', undefined, '#f5db98', 2);
        });
      b.oval(0, 0, 55, 55, gold);
      b.oval(0, 0, 46, 46, red);
      b.flecks(0, 0, 39, 43);
    });
    for (const [x, y, r] of [
      [557, 238, -0.46],
      [680, 166, -0.13],
    ])
      b.local(x, y, r, 1, () => {
        b.stem('M0 0L-11 292', 14);
        b.draw('M0 33C-31 92 -115 21 -158 158Q-114 82 -36 98Q17 82 0 33', red, gold, 2);
        b.oval(0, 0, 32, 44, b.grad(-27, 0, 28, 0, red, '#e47941', '#8a291d'));
        b.vein('#f6d38a', 4, -29, 1, 0, 12, 29, 1);
      });
  },
  // 归妹 · Mandarin ducks among spring blossoms.
  54: (b: Brush) => {
    b.sun(579, 362, 106, '#e6b150');
    b.water(350, 372, 754, 487);
    b.local(417, 50, 0, 0.65, b.plum);
    duck(b, 585, 578, 0.84, false);
    duck(b, 847, 715, 1.17, true);
    for (let j = 0; j < 13; j++)
      b.oval(b.rnd(433, 909), b.rnd(720, 868), b.rnd(6, 14), 5, '#ce5644bd', b.rnd(-0.8, 0.8));
  },
  // 解 · A shower lifting over the willows.
  40: (b: Brush) => {
    for (const [j, hue] of [
      '#ce664676',
      '#d6964f67',
      '#f0c46676',
      '#77a45475',
      '#348f8d74',
      '#456b8c64',
    ].entries()) {
      b.vein(hue, 15, 417 + j * 12, 652, 679, 30 + j * 28, 1080, 429 + j * 11);
    }
    b.hills(365, 401, 745, 343);
    b.water(362, 638, 754, 224);
    for (let j = 0; j < 82; j++) {
      const x = b.rnd(464, 1090),
        y = b.rnd(210, 690);
      b.vein(j % 4 ? '#467b803c' : '#f5cf829b', 1.6, x, y, x - 16, y + 41, x - 32, y + 82);
    }
    b.stem('M1110 140Q907 281 775 237', 13);
    willow(b, 790, 234, 1.09);
    b.dew(829, 664);
    b.dew(927, 583);
    b.ripple(795, 782, 81);
    b.ripple(572, 723, 62);
    swallow(b, 527, 566, 0.32, 0.88);
    b.cloud(531, 316, 0.88);
  },
  // 丰 · Full grain under the noonday sun.
  55: (b: Brush) => {
    b.sun(680, 398, 227, '#b94928');
    b.cloud(488, 336, 1.25);
    b.cloud(955, 239, 1.04);
    b.hills(351, 409, 780, 383, '#486652');
    for (let j = 0; j < 13; j++) {
      const y = 642 + 15 * j;
      b.draw(
        `M362 ${y} Q547 ${y - 77} 746 ${y - 4}T1098 ${y - 64}`,
        undefined,
        j % 2 ? '#b57738a8' : '#c8ac597e',
        11,
      );
    }
    for (const [x, y, scale] of [
      [715, 345, 0.84],
      [504, 486, 1.12],
      [411, 642, 0.91],
      [749, 573, 0.82],
    ]) {
      b.local(x, y, 0, scale, () => {
        b.vein('#885b28', 5, 0, 73, 279, -167, (1039 - x) / scale, (894 - y) / scale);
        for (let j = 0; j < 15; j++) {
          const t = j / 26,
            u = 558 * t * (1 - t) + ((1039 - x) / scale) * t * t,
            v = 73 * (1 - t) ** 2 - 334 * t * (1 - t) + ((894 - y) / scale) * t * t;
          const len = 53 + j * 3;
          b.vein('#84692b', 2, u, v, u - 14, v + 42, u - 49, v + len);
          for (let k = 0; k < 9; k++) {
            const px = u - k * 5,
              py = v + (k * len) / 9;
            b.oval(
              px,
              py,
              8,
              16,
              b.grad(px - 10, py - 5, px + 7, py + 3, '#965923', '#f6d680', '#bf8034'),
              k % 2 ? 0.99 : 0.29,
            );
            b.vein('#99641f99', 1, px, py + 11, px - 9, py + 16, px - 17, py + 27);
          }
        }
      });
    }
    b.blade(1024, 891, -2.73, 504, 41, 114);
    b.blade(983, 857, -1.7, 450, 37, 84, true);
    b.flecks(537, 434, 156, 131);
  },
  // 小过 · A swallow flying low across the mountain pass.
  62: (b: Brush) => {
    b.sun(876, 287, 89, '#bd5236');
    b.hills(353, 263, 752, 537);
    cliff(b, 575, 494, 356, 392);
    cliff(b, 918, 411, 415, 495, '#295665');
    b.local(922, 412, 0, 0.78, () => {
      b.stem('M0 -158V5', 5);
      for (let j = 0; j < 3; j++)
        b.local(0, -j * 38, 0, 1 - j * 0.18, () => {
          b.draw('M-27 3V-50H27V3Z', red, gold);
          b.draw('M-69 -48Q-31 -36 0 -81Q33 -39 69 -48Q50 -20 -50 -20Z', ink, gold, 2);
          b.draw('M-9 -19V0M10 -19V0', undefined, '#f3c76d', 5);
        });
    });
    b.cloud(560, 739, 1.52);
    b.cloud(935, 594, 1.25);
    swallow(b, 584, 402, 0.22, 1.72);
    swallow(b, 725, 630, 0.17, 0.62);
    b.flecks(611, 321, 181, 92);
  },
  // 恒 · A continuous silver thread of falling water.
  32: (b: Brush) => {
    b.sun(532, 356, 99, '#d7954f');
    b.hills(333, 309, 755, 511);
    cliff(b, 839, 154, 448, 693, '#396659');
    cliff(b, 684, 308, 326, 536, '#327174');
    b.water(374, 727, 777, 171);
    b.draw(
      'M742 330Q820 479 700 604Q722 739 601 800L870 809Q733 653 791 562Q871 460 788 319Z',
      b.grad(697, 531, 836, 557, '#dbe9d8', '#fffdf1', '#73aaa5', '#e2efe4'),
      gold,
      1.5,
    );
    for (let j = 0; j < 42; j++) {
      const t = j / 42;
      b.draw(
        `M${742 + 46 * t} 329 Q${820 + 54 * t} 463 ${700 + 91 * t} ${605 - t * 43} Q${722 + 11 * t} 715 ${601 + 258 * t} 805`,
        undefined,
        j % 3 ? '#fdfaeaa8' : '#55968d9c',
        b.rnd(0.75, 3),
      );
    }
    b.local(423, 155, 0, 0.65, b.pine);
    b.cloud(637, 634, 1.05);
    b.ripple(721, 812, 150);
    for (let j = 0; j < 117; j++)
      b.oval(b.rnd(609, 879), b.rnd(760, 818), b.rnd(2, 10), b.rnd(2, 6), '#fcfae7be');
  },
} satisfies Record<number, (b: Brush) => void>;
