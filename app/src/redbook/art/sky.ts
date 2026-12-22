import type { Brush } from './brush';

const ink = '#1a413d',
  bronze = '#916631',
  gilt = '#d6a54f',
  pearl = '#fff1bd';
const { PI, sin, cos } = Math;

// Restrict dry-brush striations and silk ribs to the painted silhouette.
function inShape(b: Brush, shape: Path2D, detail: () => void) {
  b.c.save();
  b.c.clip(shape);
  detail();
  b.c.restore();
}

function mistPeak(b: Brush, x: number, y: number, size: number, deep = false) {
  const { draw, grad, vein, local, rnd, flecks } = b;
  local(x, y, 0, size, () => {
    const body = draw(
      'M-236 529L-174 380L-156 263L-119 232L-97 114L-71 142L-18 16L6 0L32 52L52 35L85 178L124 207L162 353L250 535Z',
      grad(0, 0, 0, 535, deep ? '#224e48' : '#547d74', deep ? '#547e68' : '#8ba597', '#c5c3a200'),
      grad(0, 0, 0, 486, gilt, '#74593000'),
      2.4,
    );
    inShape(b, body, () => {
      draw(
        'M6 0L-5 78L24 123L-26 307L6 281L-59 515H-280V0Z',
        grad(-20, 11, -145, 455, '#f3d89b99', '#e6cd9e00'),
      );
      draw('M65 117L33 296L63 248L83 476H202L141 175Z', grad(0, 98, 0, 450, '#0c3a3577', '#2f563500'));
      for (let i = 0; i < 200; i++) {
        const u = rnd(-201, 225),
          v = rnd(0, 453),
          l = rnd(20, 116);
        vein(
          i % 4 ? '#103d371e' : '#fff0b654',
          rnd(0.6, 3.5),
          u,
          v,
          u - 7,
          v + l * 0.45,
          u + (u > 22 ? 16 : -20),
          v + l,
        );
      }
    });
    flecks(7, 48, 61, 75);
  });
}

function geese(b: Brush, x: number, y: number, scale: number) {
  for (const [dx, dy, s] of [
    [0, 0, 1],
    [81, -47, 0.69],
    [159, -64, 0.47],
  ]) {
    b.local(x + dx * scale, y + dy * scale, -0.12, s * scale, () => {
      b.draw('M-54 -20Q-14 -18 0 -4Q20 -27 49 -32Q21 -20 2 7L-7 4Q-22 -10 -54 -20', ink);
    });
  }
}

function eaves(b: Brush, x: number, y: number, size: number) {
  const { local, draw, grad, vein, oval } = b;
  local(x, y, 0, size, () => {
    draw('M-174 -15Q-133 7 -114 -3L114 -3Q142 4 174 -15L104 28H-104Z', '#643b26', bronze, 1.8);
    draw(
      'M-182 -29Q-104 1 0 -97Q97 -4 182 -29Q167 4 131 8L-131 8Q-168 -1 -182 -29',
      grad(8, -82, -9, 7, '#50776b', '#254d46', '#133536'),
      bronze,
      2,
    );
    for (let j = -13; j <= 13; j++) {
      const u = j * 12;
      vein(
        '#bcbe847a',
        1.9,
        u * 0.41,
        -78 + Math.abs(j) * 4,
        u * 0.74,
        -13,
        u,
        6 - Math.pow(j / 13, 10) * 8,
      );
      oval(u, 6 - Math.pow(j / 13, 10) * 8, 3.7, 2.2, gilt);
    }
    draw('M-182 -29 Q-104 1 0 -97 Q97 -4 182 -29M0 -97V-126', undefined, gilt, 3);
    oval(0, -111, 7, 7, gilt);
    for (const j of [-1, 1]) {
      vein(bronze, 2, 152 * j, 2, 152 * j, 22, 151 * j, 39);
      oval(j * 151, 39, 6, 6, gilt);
    }
  });
}

function sail(b: Brush, x: number, y: number, size: number, reverse = false) {
  const { local, draw, vein, grad, c, ripple } = b;
  ripple(x, y + 19, 100 * size);
  local(x, y, 0, size, () => {
    if (reverse) c.scale(-1, 1);
    draw(
      'M-168 -46Q0 -15 177 -56L130 -5Q20 17 -114 0Z',
      grad(0, -46, 0, 10, '#ab6042', '#442c20', ink),
      bronze,
      2,
    );
    vein(gilt, 3, -142, -28, 7, -3, 159, -40);
    draw('M23 -30L-9 -412M-85 -33L-98 -294', undefined, '#6d502a', 5);
    draw('M-9 -403Q-80 -415 -99 -379Q-62 -400 -8 -385', '#a73925', bronze);
    for (const [px, py, s] of [
      [-91, -79, 0.52],
      [17, -85, 1],
    ])
      local(px, py, 0, s, () => {
        const sail = draw(
          'M-29 -290Q89 -193 118 -54Q-10 -36 -69 0Q-155 -175 -29 -290',
          grad(
            -109,
            -84,
            116,
            -201,
            ...(reverse ? ['#6c3529', '#c36642', '#9d4727'] : ['#8e6b39', '#fff2bf', '#d2ad6c']),
          ),
          bronze,
          2.5,
        );
        inShape(b, sail, () => {
          for (let i = 0; i < 10; i++)
            vein(
              i % 2 ? bronze : '#f9cd8faa',
              2.7,
              -137,
              -257 + i * 30,
              4,
              -270 + i * 28,
              147,
              -297 + i * 26,
            );
          for (let i = -8; i <= 10; i++)
            vein('#ffedb34f', 1, -24 + i * 10, -288, -74 + i * 15, -170, -16 + i * 13, 0);
        });
        vein('#fce195', 2, -29, -290, -55, -148, 12, -37);
      });
    draw('M-149 -44L-10 -412L158 -55', undefined, '#5c462775', 1.8);
  });
}

function rays(b: Brush, x: number, y: number, r: number, n: number) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * PI) / n,
      s = 0.92 * r,
      t = b.rnd(r * 1.18, r * 1.83);
    b.vein(
      '#b27f384f',
      i % 4 ? 1 : 2.5,
      x + s * cos(a),
      y + s * sin(a),
      x + r * cos(a),
      y + r * sin(a),
      x + t * cos(a),
      y + t * sin(a),
    );
  }
}

function lantern(b: Brush, x: number, y: number, s: number, angle: number) {
  const { draw, local, oval, grad, vein, flecks } = b;
  local(x, y, angle, s, () => {
    const body = draw(
      'M-93 120Q-116 -6 -126 -107Q-119 -165 -3 -173Q113 -168 126 -107L93 120Q-7 161 -93 120',
      grad(0, -172, 0, 127, '#8d331f', '#de5833', '#f59149', '#ffd682'),
      bronze,
      1.9,
    );
    inShape(b, body, () => {
      for (let i = -7; i <= 7; i++)
        vein('#ffec9a80', i % 3 ? 1 : 3, i * 16, -164, i * 25, -103, i * 12, 146);
      for (let i = 0; i < 38; i++)
        vein('#922e1c33', 1, -141, -122 + 7 * i, 0, -97 + 7 * i, 141, -122 + 7 * i);
      oval(0, 13, 41, 41, '#fbe49022');
      for (let i = 0; i < 8; i++)
        oval(27 * cos((i * PI) / 4), 13 + 27 * sin((i * PI) / 4), 18, 8, '#ffe6a4b9', (i * PI) / 4);
      oval(0, 13, 7, 7, pearl);
    });
    oval(0, 122, 93, 20, bronze);
    oval(0, 122, 85, 17, pearl);
    draw('M-69 122L0 155L69 122M0 155V185', undefined, bronze, 2);
    oval(0, 154, 7, 8, '#b64021');
    flecks(12, 189, 104, 51);
  });
}

// The seven mixed hexagrams with Heaven above.
export const sky = {
  // 讼 · opposing sails, pulled apart by the current.
  6: (b: Brush) => {
    b.sun(671, 313, 84, '#db9455');
    b.hills(373, 365, 770, 245, '#6d928a');
    b.water(322, 518, 779, 359, '#397e78');
    geese(b, 790, 237, 0.89);
    sail(b, 907, 621, 0.85, true);
    sail(b, 570, 789, 1.24);
  },
  // 履 · a tiger's striped tail curls over the shallows.
  10: (b: Brush) => {
    const { draw, grad, vein, rnd, blade } = b;
    b.water(350, 541, 771, 350, '#5d9286');
    b.ripple(566, 714, 64);
    const tail =
      'M1098 222C1024 422 839 343 783 193C649 44 431 226 568 424C656 550 862 553 804 687C765 779 589 763 549 664C537 630 559 612 579 636C635 708 751 737 759 653C769 576 584 570 501 441C360 213 623 -2 808 125C894 201 953 287 1096 109Z';
    const shape = draw(
      tail,
      grad(550, 120, 722, 690, '#dc9540', '#fac965', '#d97f2b', '#ffc474'),
      bronze,
      2,
    );
    inShape(b, shape, () => {
      for (const [x, y, a, s] of [
        [1036, 219, 0.2, 1.2],
        [963, 265, 0.1, 1],
        [887, 233, -0.4, 1],
        [810, 166, -0.86, 1],
        [737, 132, -1.22, 0.83],
        [655, 120, -1.6, 0.8],
        [586, 143, -2.1, 0.88],
        [525, 198, -2.5, 0.84],
        [502, 274, -3, 0.85],
        [506, 348, 2.9, 0.87],
        [544, 430, 2.45, 0.8],
        [596, 493, 2.21, 0.86],
        [661, 532, 2.05, 0.75],
        [725, 564, 2.13, 0.72],
        [773, 604, 2.62, 0.69],
        [781, 664, -3.1, 0.7],
        [756, 713, -2.24, 0.68],
        [701, 735, -1.72, 0.58],
        [641, 732, -1.3, 0.56],
        [572, 665, -0.52, 1.1],
      ]) {
        b.local(x, y, a, s, () => {
          draw('M-96 -26Q-24 -20 55 9L-33 -2L28 12Q-9 18 -104 8 M96 44L11 42L94 17', '#392918');
        });
      }
      for (let i = 0; i < 2200; i++) {
        const x = rnd(464, 1080),
          y = rnd(93, 788);
        vein(i % 2 ? '#ffeac15c' : '#6b361a30', 1.2, x, y, x + 5, y + 3, x + 13, y + 3);
      }
    });
    for (let i = 0; i < 12; i++)
      blade(
        1001 + i * 8,
        878,
        -2.43 + i * 0.078,
        rnd(198, 452),
        rnd(11, 24),
        rnd(-118, -18),
        i % 3 === 0,
      );
    b.flecks(458, 441, 67, 65);
  },
  // 否 · the sky clears above a closed mountain gate.
  12: (b: Brush) => {
    const { draw, grad, oval, vein } = b;
    b.hills(345, 564, 782, 336, '#436b61');
    b.cloud(722, 237, 1.78);
    geese(b, 558, 152, 0.7);
    draw('M349 791L677 719L1108 712V925H349Z', grad(0, 721, 0, 917, '#929365', '#d3b97a00'));
    draw('M545 495H952V801H545Z', grad(550, 533, 550, 804, '#755135', '#ce9a60', '#9d6845'), bronze, 3);
    draw(
      'M616 793V618C619 441 878 441 881 618V793Z',
      grad(622, 629, 880, 629, '#51271f', '#a7442d', '#642414'),
      gilt,
      3,
    );
    for (let j = 0; j < 12; j++)
      vein(
        j === 6 ? '#231c19' : '#421e1944',
        j === 6 ? 5 : 2,
        617 + 22 * j,
        535 + Math.abs(6 - j) ** 2 * 2.3,
        617 + 22 * j,
        622,
        617 + 22 * j,
        791,
      );
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) oval(643 + 42 * i, 620 + 44 * j, 4, 4, gilt);
    for (const j of [-1, 1]) {
      oval(749 + 29 * j, 692, 20, 20, bronze);
      oval(749 + 29 * j, 699, 13, 13, gilt);
      oval(749 + 29 * j, 699, 8, 8, '#522319');
      draw('M' + (749 + j * 169) + ' 500v289', undefined, '#743021', 25);
    }
    eaves(b, 749, 474, 1.64);
    for (let j = 0; j < 5; j++)
      draw(
        'M' + (550 - j * 13) + ' ' + (796 + j * 13) + 'h' + (400 + j * 26),
        undefined,
        j % 2 ? '#9da58a' : '#5c7661',
        12,
      );
    b.cloud(978, 370, 0.91);
  },
  // 同人 · sky lanterns rising together.
  13: (b: Brush) => {
    b.hills(339, 572, 792, 324, '#335c5b');
    b.cloud(883, 332, 1.3);
    lantern(b, 900, 239, 0.56, 0.18);
    lantern(b, 913, 581, 0.76, 0.21);
    lantern(b, 601, 472, 1.33, -0.17);
    b.cloud(614, 789, 1.77);
  },

  // 无妄 · first thunder and wild narcissus.
  25: (b: Brush) => {
    const { draw, grad, vein, rnd, blade, oval } = b;
    b.cloud(812, 237, 1.72);
    b.cloud(615, 292, 1.35);
    draw(
      'M787 285L697 412L735 390L686 508L807 346L754 367L818 282',
      grad(777, 285, 681, 508, '#bf8c44', pearl),
      gilt,
      1.5,
    );
    for (let i = 0; i < 69; i++) {
      const x = rnd(482, 1063),
        y = rnd(284, 775);
      vein('#4d716a42', 1, x, y, x - 7, y + 26, x - 16, y + 67);
    }
    for (let i = 0; i < 16; i++)
      blade(717 + i * 6, 913, -2.46 + i * 0.11, rnd(291, 534), rnd(11, 33), rnd(-162, 73), i % 4 === 0);
    for (const [x, y, a, s] of [
      [923, 425, 0.64, 0.94],
      [505, 504, -0.9, 0.83],
      [683, 619, 0.13, 1.2],
    ]) {
      vein('#7a873d', 8, 766, 901, x + 22, y + 156, x, y);
      b.local(x, y, a, s, () => {
        for (let i = 0; i < 6; i++)
          b.local(0, 0, (i * PI) / 3, 1, () => {
            draw(
              'M0 22Q-67 -56 0 -116Q69 -44 0 22',
              grad(0, -102, 0, 13, '#fffef4', '#fff9df', '#c7b15a'),
              '#ae965a',
              1.5,
            );
            for (let j = -4; j <= 4; j++) vein('#b99c5a65', 0.9, 0, 4, j * 12, -68, 0, -115);
          });
        for (let i = 0; i < 10; i++) oval(23 * cos(i * 0.628), 23 * sin(i * 0.628), 16, 14, '#ed9a2f');
        oval(0, 0, 25, 24, '#ae441d');
        for (let i = 0; i < 7; i++) oval(14 * cos(i * 0.898), 14 * sin(i * 0.898), 4, 5, pearl);
      });
    }
  },
  // 遁 · a tiny hermitage above a ravine.
  33: (b: Brush) => {
    mistPeak(b, 913, 197, 1.27);
    mistPeak(b, 599, 350, 0.89);
    b.cloud(660, 522, 1.73);
    b.cloud(922, 656, 1.35);
    mistPeak(b, 724, 501, 0.81, true);
    b.draw('M647 447h146v79h-146Z', b.grad(653, 451, 644, 520, '#875337', '#f1cc7c'), bronze, 2);
    b.draw('M686 526V458H717V526M742 467H776V496H742Z', ink);
    eaves(b, 720, 442, 0.63);
    for (let j = 0; j < 6; j++)
      b.vein('#f5ce87', 1.7, 744 + 6 * j, 469, 744 + 6 * j, 485, 744 + 6 * j, 494);
    geese(b, 494, 292, 0.93);
    b.cloud(595, 757, 1.87);
  },
  // 姤 · two currents meet around a silk kite under willow leaves.
  44: (b: Brush) => {
    const { draw, grad, vein, oval, blade } = b;
    b.cloud(575, 348, 1.37);
    b.cloud(880, 684, 1.44);
    b.local(673, 459, -0.37, 1, () => {
      draw(
        'M0 -243L229 -5L0 256L-229 -5Z',
        grad(-230, -74, 165, 143, '#1f594c', '#79a595', '#164e4c'),
        bronze,
        3,
      );
      draw(
        'M0 -243L0 0L-229 -5ZM0 0L0 256L229 -5Z',
        grad(-107, -162, 90, 188, '#b93e27', '#e58852', '#ae4028'),
        gilt,
        3,
      );
      for (let i = 1; i < 6; i++)
        b.local(0, 0, 0, 0.99 - i * 0.047, () =>
          draw('M0 -243L229 -5L0 256L-229 -5Z', undefined, i % 2 ? pearl : gilt, 1.9),
        );
      oval(0, 0, 111, 111, '#fcebbf');
      for (let i = 0; i < 12; i++)
        b.local(0, 0, (i * PI) / 6, 1, () => {
          draw('M0 -100Q-44 -79 0 -18Q46 -74 0 -100', i % 2 ? '#ba5133' : ink, gilt, 2);
          vein(pearl, 1.4, 0, -86, -5, -57, 0, -38);
        });
      oval(0, 0, 28, 28, gilt);
      oval(0, 0, 16, 16, '#a83721');
      draw('M0 255C-95 322 45 378 -79 456Q89 368 0 255', '#be5132', bronze, 1);
      draw('M0 255Q-8 363 61 379Q-35 298 0 255', gilt);
    });
    draw('M664 464Q659 711 396 903', undefined, '#765f4785', 1.7);
    for (let i = 0; i < 3; i++) {
      const x = 931 + i * 82;
      vein(bronze, 3, x + 33, 92, x - 109, 312, x, 468);
      for (let j = 0; j < 9; j++) {
        const t = j / 10;
        blade(
          x + 33 * (1 - t) ** 2 - 218 * t * (1 - t),
          92 + 440 * t - 64 * t * t,
          j % 2 ? 0.84 : 1.75,
          109 - j * 3,
          9,
          32,
          j % 3 === 0,
        );
      }
    }
  },

  // 大有 · ears of ripe grain under the high sun.
  14: (b: Brush) => {
    const { local, oval, grad, vein, rnd } = b;
    rays(b, 736, 327, 162, 91);
    b.sun(736, 327, 157, '#d85a28');
    b.hills(375, 621, 763, 267, '#84a278');
    for (let i = 0; i < 10; i++)
      b.blade(747 + i * 15, 927, -2.69 + 0.16 * i, rnd(275, 482), 14, rnd(0, 136), i % 2 === 0);
    for (const [x, y, a, s] of [
      [856, 392, 0.61, 0.87],
      [550, 450, -0.69, 1],
      [969, 568, 0.82, 0.62],
      [714, 446, -0.16, 1.34],
    ]) {
      const sx = x - 164 * sin(a) * s,
        sy = y + 164 * cos(a) * s;
      vein('#b88338', 5, 829, 925, sx - 56 * sin(a), sy + 140, sx, sy);
      local(x, y, a, s, () => {
        vein(bronze, 2, 0, -157, -6, 28, 0, 170);
        for (let j = 0; j < 13; j++)
          for (const sign of [-1, 1]) {
            const h = -137 + 22 * j,
              u = sign * (j < 3 ? 14 : 24);
            local(u, h + sign * 5, sign * 0.6, 1, () => {
              vein(gilt, 1.5, 0, -11, 1, -55, 7 + sign * 3, -81);
              oval(0, 0, 13, 33, bronze);
              oval(0, 0, 11.6, 32, grad(-13, 1, 14, 1, '#9d5e1e', '#f4ba44', '#fff0a2', '#bd731a'));
              vein('#ffe69f', 1.4, -1, -28, -6, -5, 0, 30);
            });
          }
      });
    }
  },

  // 噬嗑 · the flash opens a cleft between crags.
  21: (b: Brush) => {
    const { draw, grad, vein, rnd } = b;
    b.sun(783, 362, 180, '#ca5633');
    b.cloud(579, 269, 1.52);
    b.cloud(963, 191, 1.19);
    for (const sign of [-1, 1])
      b.local(709, 775, 0, 1, () => {
        if (sign < 0) b.c.scale(-1, 1);
        const cliff = draw(
          'M10 98L35 -67L119 -209L98 -244L188 -291L198 -357L275 -323L368 -123L384 141Z',
          grad(184, -353, 287, 130, sign < 0 ? '#346357' : '#153f43', '#42766b', '#86a59100'),
          gilt,
          2,
        );
        inShape(b, cliff, () => {
          for (let i = 0; i < 195; i++) {
            const x = rnd(55, 344),
              y = rnd(-349, 98);
            vein(i % 4 ? '#0c262d44' : '#eae99c70', rnd(0.5, 4), x, y, x - 4, y + 34, x - 62, y + 133);
          }
        });
      });
    draw(
      'M818 167L728 289L666 306L565 445L715 417L640 555L680 548L700 583L640 822L776 502L712 515L838 361L681 388L746 321L757 280L829 170Z',
      grad(739, 115, 632, 817, '#ffdf91', '#fffdcc', '#f29245'),
      bronze,
      2,
    );
    draw('M816 171L708 333L618 414L799 379L674 537L735 516L645 810', undefined, '#fffded', 4);
    draw(
      'M690 314L569 336L540 374L395 418M779 405L844 400L893 440L992 459M680 556L620 582L562 657',
      undefined,
      '#dfa345',
      2.6,
    );
    for (let k = 0; k < 30; k++) {
      const x = rnd(391, 1033),
        y = rnd(232, 536);
      vein('#fbd7889e', rnd(0.5, 1.8), x, y, x - 39, y + 93, x - 94, y + 168);
    }
    b.hills(338, 688, 752, 251, '#335863');
    b.flecks(657, 764, 148, 225);
    b.flecks(757, 418, 103, 113);
  },
  // 晋 · the morning sun rises behind successively higher eaves.
  35: (b: Brush) => {
    b.sun(606, 434, 208, '#e07947');
    b.hills(313, 547, 772, 329, '#9c9d6c');
    geese(b, 441, 312, 0.84);
    for (let i = 0; i < 6; i++) {
      const y = 781 - i * 95,
        scale = 1.13 - i * 0.126;
      b.local(811, y, 0, 1, () => {
        b.c.scale(scale, 1);
        b.draw('M-105 -10H105V93H-105Z', b.grad(0, 0, 0, 90, '#8e4428', '#d88449', '#fff0b3'), bronze);
        for (let j = -2; j <= 2; j++) {
          b.oval(40 * j, 53, 12, 25, ink);
          b.oval(40 * j, 54, 8, 19, '#ffd48b');
        }
      });
      eaves(b, 811, y, scale);
    }
    b.cloud(752, 798, 2.1);
    b.cloud(910, 609, 1.17);
  },

  // 睽 · a pair of long-tailed birds turn away from one another.
  38: (b: Brush) => {
    const { draw, local, grad, oval, vein } = b;
    b.sun(695, 344, 183, '#d66135');
    b.water(381, 665, 740, 219);
    b.stem('M1098 563Q1005 647 746 651Q532 660 392 608M544 642Q489 702 413 703', 14);
    for (const [x, y, s, side] of [
      [608, 486, 1, 1],
      [845, 502, 0.91, -1],
    ]) {
      local(x, y, side * 0.05, s, () => {
        if (side < 0) b.c.scale(-1, 1);
        const shade = side < 0 ? '#88401f' : '#143e3d',
          coat = side < 0 ? '#ce6432' : '#467874';
        draw('M-18 84L-33 157L-46 162M17 94L7 158L-5 162', undefined, bronze, 5);
        for (let j = 0; j < 4; j++)
          local(86, 43, j * 0.14 + 0.81, 1, () => {
            draw('M0 -17 Q209 -36 334 6Q223 34 0 5', grad(5, 0, 331, 1, shade, coat, '#e7b663'), bronze);
            vein(pearl, 1, 0, 0, 166, -6, 328, 5);
          });
        draw(
          'M-76 -67C-125 -3 -73 131 48 126Q108 122 145 98C83 26 82 -35 13 -69Q-36 -78 -76 -67Z',
          grad(21, -73, -58, 118, shade, coat, '#fff0cd'),
          bronze,
          1.6,
        );
        oval(-54, -63, 57, 55, shade);
        draw('M-105 -67L-157 -51L-103 -46Z', gilt, bronze, 1.4);
        draw('M-95 -71Q-58 -97 -6 -67Q-50 -83 -95 -63', '#fff8d4');
        oval(-77, -56, 10, 10, gilt);
        oval(-77, -56, 7, 7, '#101d17');
        oval(-80, -59, 2.5, 2.5, pearl);
        for (let j = 0; j < 8; j++)
          local(-21, 6, j * 0.107 - 0.13, 1 - j * 0.055, () => {
            draw('M0 0Q34 -62 184 87Q26 79 0 0', grad(24, 7, 163, 72, coat, shade), gilt, 1.6);
            vein('#dabe8699', 1.2, 14, 0, 44, 33, 156, 76);
          });
      });
    }
    for (let j = 0; j < 5; j++) b.blade(1002, 603, -1.64 + j * 0.45, 120 + j * 8, 13, -41, j % 2 === 0);
  },
  // 鼎 · bronze vessel, square handles and a raised cloud-scroll frieze.
  50: (b: Brush) => {
    const { draw, local, grad, oval, vein, flecks } = b;
    b.cloud(710, 258, 1.71);
    local(737, 554, 0, 1, () => {
      const metal = grad(
        -275,
        -111,
        245,
        4,
        '#a49251',
        '#354935',
        '#71927a',
        '#466451',
        '#1c3c39',
        '#897331',
      );
      oval(0, 308, 272, 23, '#7f74451c');
      for (const j of [-1, 1])
        local(0, 0, 0, 1, () => {
          b.c.scale(j, 1);
          const ear = 'M141 -144V-268Q149 -301 212 -292Q241 -290 241 -260V-128';
          draw(ear, undefined, bronze, 33);
          draw(ear, undefined, ink, 28);
          draw(ear, undefined, gilt, 2);
          draw(
            'M120 125L171 308L225 308L200 289L204 127',
            grad(127, 110, 227, 104, ink, '#6f8054', ink),
            bronze,
            3,
          );
          draw('M157 176L180 292H193L179 186Z', gilt);
        });
      draw('M-249 -152C-263 87 -186 179 0 182C178 180 264 91 249 -152Z', metal, bronze, 3);
      for (let j = -5; j <= 5; j++)
        vein('#ebd69293', 2, j * 45, -23, j * 44, 109, j * 24, 171 - Math.abs(j) ** 2 * 1.22);
      draw('M-251 -113Q0 -51 251 -113L245 -14Q0 49 -245 -14Z', ink, gilt, 4);
      for (let i = -4; i <= 4; i++)
        local(i * 53, -35 - i * i * 1.38, -i * 0.052, 0.78, () => {
          draw('M-23 38V-37H24V9H-2V-12H8M29 28H-9V-28', undefined, gilt, 4);
        });
      for (let j = -2; j <= 2; j++) {
        oval(j * 81, 79 - j * j * 5, 13, 13, gilt);
        oval(j * 81, 79 - j * j * 5, 9, 9, '#745425');
      }
      draw('M-276 -175Q0 -219 276 -175L268 -137Q0 -77 -268 -137Z', metal, gilt, 4);
      oval(0, -175, 276, 34, gilt);
      oval(0, -176, 256, 24, '#132d28');
      for (let j = 0; j < 3; j++)
        local(-92 + 74 * j, -198, 0, 0.8 + j * 0.13, () => {
          draw(
            'M0 0C155 -98 -83 -124 43 -223C-135 -128 113 -74 0 0',
            grad(0, 0, 0, -194, '#e8e5ccba', '#97b1a600'),
          );
        });
      flecks(-138, 120, 79, 110);
      flecks(219, 3, 78, 79);
    });
  },
  // 旅 · a red travelling lantern over a winding mountain pass.
  56: (b: Brush) => {
    const { draw, grad, oval, vein, local } = b;
    mistPeak(b, 883, 249, 1.12);
    mistPeak(b, 516, 459, 0.83);
    b.cloud(809, 553, 1.82);
    draw(
      'M398 916C536 701 938 758 857 691Q832 663 743 662C883 641 1009 697 848 757Q645 819 549 935',
      grad(0, 629, 0, 941, '#c89551', '#f6e3aa', '#a4824c00'),
    );
    b.stem('M1011 950Q1022 572 1042 104M1065 229Q862 228 526 166', 21);
    draw(
      'M995 238L1050 214M994 244L1057 221M1020 204L1037 252M1026 199L1043 250',
      undefined,
      '#543519',
      6,
    );
    local(672, 419, 0.02, 1, () => {
      draw('M-54 -113Q-37 -153 0 -241L54 -113', undefined, bronze, 5);
      oval(
        0,
        0,
        149,
        136,
        grad(-134, -39, 132, 21, '#a12e20', '#e85230', '#ffad46', '#ffcd66', '#d83521', '#99251b'),
      );
      for (let j = -7; j <= 7; j++) vein('#8f321da3', 2, j * 9, -116, j * 33, 0, j * 9, 114);
      for (let j = -7; j <= 7; j++) {
        const r = 147 * Math.sqrt(1 - (j / 9) ** 2);
        vein('#ffce7699', 1.6, -r, j * 15, 0, j * 15 + 19, r, j * 15);
      }
      for (const y of [-116, 116]) {
        draw('M-76 ' + (y - 11) + 'h152v22h-152Z', '#55351c', gilt, 4);
      }
      oval(0, 144, 14, 15, gilt);
      for (let i = 0; i < 27; i++)
        vein(i % 6 ? '#b92c1f' : gilt, 2, 0, 159, i - 11, 193, (i - 13) * 1.25 - 12, 242);
    });
    geese(b, 392, 344, 0.85);
  },
  // 未济 · a fox on the last rock, tail brushing the water.
  64: (b: Brush) => {
    const { draw, grad, oval, vein, rnd } = b;
    b.sun(621, 318, 157, '#e26e42');
    b.hills(361, 438, 767, 233, '#668578');
    b.water(322, 519, 804, 378);
    for (let i = 0; i < 39; i++) {
      const v = rnd(524, 847),
        u = rnd(535, 653);
      vein(i % 3 ? gilt : pearl, rnd(0.8, 3), u, v, u + 41, v + rnd(-6, 6), u + rnd(49, 88), v);
    }
    draw(
      'M346 780L410 695L471 642L649 634L762 740L674 791Z',
      grad(524, 626, 531, 788, '#87a291', '#234746', '#43685f00'),
      bronze,
      1.5,
    );
    draw('M572 666Q490 767 382 783L490 663L621 657', '#243e383a');
    b.ripple(428, 785, 35);
    b.ripple(905, 707, 81);
    const fur = grad(682, 407, 569, 755, '#a93922', '#df6731', '#d98d40', '#fdf1ca');
    draw('M532 552C395 485 404 763 349 799Q531 759 553 615Z', fur, bronze, 2);
    draw('M351 797Q395 732 402 695L418 720L437 686L446 717L467 681L470 739Z', '#fff4d7');
    draw(
      'M484 674C421 485 648 507 649 389L655 320L700 366L754 352L796 406L855 425Q827 454 749 463Q760 548 700 586L689 650L725 677H647L628 605L590 650L617 674Z',
      fur,
      bronze,
      2.4,
    );
    draw(
      'M708 407Q747 425 849 426Q805 460 747 460Q752 512 692 579Q734 501 699 477L682 482L708 451L674 448',
      '#fff8da',
    );
    draw('M661 339L695 380L673 401Z', ink);
    oval(757, 400, 8, 5, ink, 0.14);
    oval(760, 398, 2, 2, pearl);
    oval(849, 425, 9, 7, ink);
    vein('#75301c', 3, 546, 655, 651, 541, 538, 556);
    for (let j = 0; j < 80; j++) {
      const u = rnd(518, 601),
        v = rnd(551, 617);
      vein('#ffdfa957', 1.2, u, v, u - 12, v + 7, u - 27, v + 22);
    }
    b.flecks(696, 385, 121, 48);
  },
} satisfies Record<number, (b: Brush) => void>;
