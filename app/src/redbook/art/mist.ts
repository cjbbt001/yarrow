import type { Brush, Scene } from './brush';

// The seven river scenes (坎上) and seven wind scenes (巽上).
const gold = '#ab7b3e',
  silk = '#fff4d3',
  ink = '#233f3b';

function shower({ rnd, vein, cloud }: Brush, slant: number) {
  cloud(568, 298, 1.38);
  cloud(878, 229, 1);
  for (let i = 0; i < 155; i++) {
    const x = rnd(429, 1042),
      y = rnd(224, 725),
      d = rnd(12, 105);
    vein(
      i % 6 ? '#497d793f' : '#fffbe9ce',
      rnd(0.65, 2),
      x,
      y,
      x + (slant * d) / 2,
      y + d / 2,
      x + slant * d,
      y + d,
    );
  }
}

function stone(b: Brush, x: number, y: number, s: number, a = 0) {
  const { local, draw, grad, vein, rnd, oval } = b;
  local(x, y, a, s, () => {
    draw(
      'M-121 0Q-120 -35 -90 -44L-50 -67Q-14 -79 35 -72L85 -48Q105 -35 122 -3C80 17 -64 26 -121 0',
      grad(-6, -76, 15, 17, '#b6b48a', '#52847c', '#1f4548'),
      '#4c5943',
      1.8,
    );
    draw(
      'M-113 -14L-90 -42L-52 -66Q-11 -80 29 -70L78 -48Q20 -48 -17 -23L-102 -12Z',
      grad(0, -70, 0, -20, '#ece2bc', '#909e76'),
      gold,
    );
    for (let i = 0; i < 50; i++) {
      const u = rnd(-90, 86);
      vein(
        i % 4 ? '#36575266' : '#eed59380',
        rnd(0.45, 2),
        u,
        -13 - (u + 95) * 0.17,
        u - 7,
        -4,
        u - 14,
        7,
      );
      oval(u, rnd(-37, -23), rnd(1, 6), rnd(1, 4), i % 3 ? '#5662339c' : '#e3be67');
    }
  });
}

function winds({ vein, rnd }: Brush, y: number, slope: number) {
  for (let k = 0; k < 12; k++) {
    const d = rnd(0, 130);
    vein(
      k % 3 ? '#fff9ed90' : '#ae8a5083',
      rnd(0.8, 2.3),
      365,
      y + d,
      697,
      y + d - slope * 1.46,
      1080,
      y + d - slope * 0.68,
    );
  }
}

function grains(
  { local, grad, vein, oval, blade, rnd }: Brush,
  x: number,
  y: number,
  a: number,
  s: number,
) {
  local(x, y, a, s, () => {
    vein('#89743c', 5, 0, 0, 27, -457, -185, -456);
    vein('#e8b452', 2, 0, 0, 27, -457, -185, -456);
    blade(-14, -206, -1.4, 272, 17, -24);
    blade(-49, -315, -2.82, 213, 14, 43, true);
    for (let m = 0; m < 7; m++) {
      const dx = -97 - m * 16,
        dy = -426 - m * 5;
      vein('#8d7635', 2, dx, dy, dx - 68, dy - 6, dx - 117, dy + 138);
      for (let k = 0; k < 9; k++) {
        const f = k / 9,
          xx = dx - f * (110 + 16 * (1 - f)),
          yy = dy + 137 * f * f;
        for (const side of [-1, 1]) {
          const u = xx + side * 7;
          const col = grad(u - 6, yy, u + 5, yy, '#995329', m % 2 ? '#d4a23b' : '#db9338', '#ffe899');
          oval(u, yy, 6.4, 14, col, 0.72 - 0.26 * side + rnd(-0.12, 0.12));
          vein('#d198418f', 1, u, yy, u - 12, yy + 22, u - 14 + side * 4, yy + 34);
        }
      }
    }
  });
}

function skiff({ local, draw, vein, grad }: Brush, x: number, y: number, s: number) {
  local(x, y, 0, s, () => {
    draw(
      'M-178 -44Q-63 -5 163 -45L119 -6Q0 15 -131 -1Z',
      grad(0, -45, 0, 7, '#c58842', '#86422a', '#3d3122'),
      ink,
      2,
    );
    vein('#eac181', 3, -162, -33, -31, 5, 148, -33);
    draw(
      'M-99 -29Q-115 -102 -27 -92C10 -91 21 -58 19 -23L-42 -23Q-31 -84 -77 -82Q-105 -74 -99 -29Z',
      grad(0, -93, 0, -26, '#f0cd8b', '#916432', '#57381f'),
      ink,
      2,
    );
    draw('M-99 -29Q-105 -84 -77 -82Q-31 -84 -42 -23Z', ink);
    for (let i = 0; i < 8; i++) vein(gold, 1.7, -72 + i * 6, -88, -25 + 5 * i, -87, -40 + i * 8, -27);
    vein(ink, 5, -82, -36, -151, -7, -207, 23);
    vein('#c0914c', 3, -75, -38, -142, -7, -198, 21);
  });
}

function goose(b: Brush, x: number, y: number, a: number, s: number) {
  const { local, draw, oval, grad, vein } = b;
  local(x, y, a, s, () => {
    for (const side of [-1, 1]) {
      local(34, 0, side > 0 ? -0.18 : 0.1, 1, () => {
        b.c.scale(1, side);
        draw(
          'M-81 0C-35 55 27 154 184 153C136 123 91 63 73 15Z',
          grad(-6, 5, 58, 163, '#fff7d6', '#9d754a', '#474334', '#252e30'),
          '#6a542e',
          2,
        );
        for (let i = 0; i < 16; i++) {
          const t = i / 16;
          const xx = -61 + 229 * t,
            yy = 34 + 118 * Math.sqrt(t);
          draw(
            'M' +
              (-43 + 110 * t) +
              ' 18Q' +
              (xx - 37) +
              ' ' +
              yy +
              ' ' +
              xx +
              ' ' +
              yy +
              'Q' +
              (xx + 8) +
              ' ' +
              (yy - 7) +
              ' ' +
              (14 + 64 * t) +
              ' 15',
            grad(0, 20, 0, 142, '#95734070', '#634a30b8', '#202929cc'),
            '#d7b37099',
            1.3,
          );
        }
      });
    }
    draw(
      'M-196 -6L-166 -14C-128 -32 -127 -6 -79 -12C26 -36 85 -9 146 1L101 21Q66 8 30 19C-66 27 -79 -2 -122 -1Q-160 8 -167 -3Z',
      grad(0, -21, 0, 18, ink, '#9d7853', '#fff6d9'),
      '#6f5535',
      1.5,
    );
    draw('M-196 -6L-162 -14L-167 -3Z', '#c86d34');
    oval(-148, -11, 4, 4, ink);
    oval(-149, -12, 1.4, 1.4, silk);
    vein('#fbf6db', 3, -125, -1, -92, -10, -30, 2);
  });
}

function mandarin(b: Brush, x: number, y: number, s: number, flip = 1) {
  const { local, c, draw, grad, oval, vein, ripple } = b;
  ripple(x, y + 24, 136 * s);
  local(x, y, 0, s, () => {
    c.scale(flip, 1);
    draw(
      'M-109 3C-138 -88 16 -58 66 -52L154 -73L108 -5Q72 37 -53 27Z',
      grad(0, -70, 0, 28, ink, '#3c8277', '#a95d30', '#fff2ca'),
      ink,
      2,
    );
    draw(
      'M-63 -23Q40 -70 102 -147Q121 -26 45 -14Z',
      grad(85, -154, 9, -6, '#74361f', '#ed8636', '#ffc872', '#c94d20'),
      gold,
      2,
    );
    for (let i = 0; i < 16; i++)
      vein('#733b1b91', 1.5, -36 + i * 6, -21, 80 + i * 2, -64, 102, -139 + i * 5);
    draw(
      'M-87 -1Q-126 -38 -116 -77L-158 -78L-126 -96C-90 -174 -12 -105 2 -91Q-14 -70 -43 -68L-25 -22Q-49 18 -87 -1Z',
      grad(-96, -130, -45, 6, ink, '#476a4e', '#b7582d', '#793a24', '#612e35'),
      ink,
      2,
    );
    draw('M-117 -87Q-101 -135 -26 -101Q-66 -97 -83 -60L-62 -30Q-117 -48 -117 -87', silk);
    draw('M-158 -78L-114 -98L-105 -79Z', '#c4482d');
    oval(-99, -91, 7, 7, ink);
    oval(-101, -93, 2.7, 2.7, silk);
    for (let i = 0; i < 20; i++) vein('#f8d688', 1.6, -83, -76, -66, -58, -73 + i * 1.95, -36);
    for (let i = 0; i < 6; i++)
      vein(i % 2 ? ink : silk, 3, -39 + i * 6, -24, -44 + i * 6, -15, -32 + i * 6, -7);
  });
}

function lantern(b: Brush, x: number, y: number, s: number) {
  const { local, draw, grad, oval, vein } = b;
  local(x, y, 0, s, () => {
    vein(gold, 4, 0, -209, 0, -150, 0, -86);
    for (const t of [-1, 1])
      draw('M-39 ' + t * 78 + 'h78v' + t * 22 + 'h-78Z', grad(-40, 0, 40, 0, ink, gold, ink), gold, 1.5);
    oval(0, 0, 107, 90, grad(-110, -8, 109, 8, '#652224', '#b33021', '#ffac49', '#d43e24', '#6b2620'));
    for (const t of [-1, 1]) {
      for (let k = -3; k < 4; k++) vein('#ffdc90ac', 2, k * 10, -85, k * 56, 0, k * 10, 85);
      vein('#e1ad4b', 3, -54, t * 77, 0, t * 67, 54, t * 77);
    }
    for (let k = -14; k <= 14; k++)
      vein(k % 3 ? '#be4026' : gold, 2, 0, 105, k * 0.67, 134, 16 + k, 191 - Math.abs(k) * 0.6);
    oval(0, 108, 10, 13, gold);
  });
}

// Each composition follows the image in the corresponding 象辞.
export const mist: Record<number, Scene> = {
  // 屯 · 雷雨中破土
  3(b) {
    const { water, hills, blade, vein, dew, local, draw, grad } = b;
    hills(414, 422, 663, 360);
    water(339, 644, 759, 292);
    shower(b, -0.24);
    draw(
      'M636 831Q713 618 665 484Q619 383 700 307L721 305C606 450 789 493 668 834Z',
      grad(647, 331, 748, 815, '#9fbc3d', '#386331', '#243d27'),
      gold,
      2,
    );
    for (const [x, y, a, l, w, d, j] of [
      [694, 546, -0.46, 378, 96, -138, 0],
      [677, 475, -2.76, 324, 92, 117, 1],
      [655, 399, -1.07, 263, 57, -82, 0],
      [688, 629, -2.55, 277, 66, -93, 0],
    ]) {
      blade(x, y, a, l, w, d, !!j);
    }
    vein('#b6c571', 3, 664, 817, 724, 646, 682, 505);
    local(378, 355, 0.06, 0.63, () => dew(0, 0));
    dew(940, 377);
    stone(b, 739, 849, 1.19);
    stone(b, 568, 866, 0.78, 0.05);
    stone(b, 858, 824, 0.58, -0.22);
  },
  // 需 · 云上于天，泊舟候雨
  5(b) {
    b.sun(786, 364, 157, '#d5974e');
    b.hills(396, 479, 687, 240);
    b.water(321, 635, 821, 295);
    b.cloud(669, 307, 2.03);
    b.cloud(824, 428, 1.87);
    b.cloud(493, 444, 0.83);
    skiff(b, 685, 794, 1.42);
    b.stem('M393 825L386 684', 14);
    b.vein(gold, 3, 391, 699, 439, 778, 476, 748);
    b.ripple(407, 825, 37);
    b.blade(1033, 847, -1.95, 227, 21, 35);
    b.blade(1035, 846, -2.52, 247, 24, 37, true);
  },
  // 比 · 水聚于地，鸳鸯相依
  8(b) {
    b.hills(411, 392, 737, 232, '#718452');
    b.water(360, 505, 777, 425);
    b.sun(611, 382, 88, '#c6572e');
    b.local(504, 75, -0.05, 0.54, b.reeds);
    mandarin(b, 841, 586, 0.85);
    mandarin(b, 623, 775, 1.35, -1);
    b.blade(1101, 858, -2.18, 327, 28, 25);
    b.blade(1065, 884, -2.72, 312, 26, 61, true);
  },
  // 蹇 · 山上有水，瀑布阻路
  39(b) {
    b.sun(594, 308, 105);
    b.hills(383, 197, 708, 650, '#345769');
    b.cloud(681, 420, 1.38);
    b.water(421, 734, 681, 213);
    b.hills(548, 362, 529, 480, '#21463d');
    b.draw(
      'M733 481L857 430L973 497L1010 740L1064 833H576L707 645Z',
      b.grad(806, 462, 771, 848, '#1e403d', '#477265', '#90aa8200'),
    );
    for (let k = 0; k < 58; k++) {
      const x = b.rnd(793, 948),
        y = b.rnd(488, 561);
      b.vein(
        k % 3 ? '#2245386e' : '#edc06d87',
        b.rnd(0.7, 3),
        x,
        y,
        x + 12,
        y + 95,
        x + b.rnd(-26, 33),
        y + b.rnd(106, 234),
      );
    }
    stone(b, 841, 517, 1.16, -0.14);
    b.draw(
      'M756 474Q833 513 766 642Q723 756 857 839L610 828C833 683 682 587 756 474',
      b.grad(675, 576, 808, 595, '#e7faf743', '#fffae9', '#aed1be', '#fffaee', '#64aabd13'),
    );
    for (let i = 0; i < 33; i++)
      b.draw(
        'M756 477Q' +
          (785 + i * 2) +
          ' 567 ' +
          (741 + i) +
          ' 656Q' +
          (702 + i * 2) +
          ' 766 ' +
          (625 + i * 7) +
          ' 835',
        undefined,
        i % 3 ? '#fcfce3ba' : '#51767768',
        b.rnd(0.5, 2),
      );
    b.ripple(742, 830, 81);
    b.local(628, 123, -0.06, 0.46, b.pine);
    stone(b, 519, 842, 1.44, 0.09);
    stone(b, 920, 855, 0.96, -0.09);
  },
  // 井 · 木上有水，井栏与汲桶
  48(b) {
    const { draw, grad, oval, vein, local } = b;
    local(263, -4, 0, 0.8, b.bamboo);
    b.hills(352, 514, 780, 321);
    draw(
      'M478 676V790C489 890 929 895 963 790V676Z',
      grad(476, 0, 963, 0, '#495f52', '#c6bf92', '#9d9d81', '#344d47'),
      ink,
      2,
    );
    for (let i = 0; i < 6; i++) {
      const x = 515 + i * 77,
        y = 766 - ((x - 723) / 245) ** 2 * 39;
      vein('#5b533b', 3, x, y - 31, x, y, x, y + 91);
    }
    oval(722, 680, 245, 78, grad(469, 660, 927, 679, '#ab9a6e', '#e9d3a0', '#817957'));
    oval(722, 678, 197, 52, grad(723, 639, 722, 725, '#11251c', '#38635a', '#75a58a'));
    b.stem('M498 676L484 352', 29);
    b.stem('M475 387L570 315L900 289', 26);
    vein('#725134', 5, 714, 306, 729, 367, 724, 425);
    draw('M633 509Q737 318 809 509', undefined, gold, 5);
    draw(
      'M624 504L648 622Q722 663 797 622L815 503Z',
      grad(622, 0, 811, 0, '#7f4324', '#f3c37b', '#995120', '#623820'),
      gold,
      2,
    );
    for (let i = 0; i < 12; i++)
      vein('#6242249d', 2, 626 + i * 17, 511, 640 + i * 15, 570, 650 + i * 13.2, 623);
    for (const y of [531, 598]) vein(ink, 9, 638, y, 720, y + 46, 806, y);
    oval(720, 502, 96, 26, '#c1904e');
    oval(720, 502, 87, 19, '#27574c');
    local(820, 502, 0, 0.56, () => b.dew(0, 0));
    stone(b, 479, 833, 0.9);
    stone(b, 628, 879, 0.68);
  },
  // 节 · 泽上有水，节节分流
  60(b) {
    b.water(341, 331, 781, 595, '#397882');
    b.local(211, -194, 0.16, 0.95, b.bamboo);
    for (let i = 0; i < 6; i++) {
      const f = i / 5,
        x = 936 - 435 * f + Math.sin(i * 1.4) * 99,
        y = 473 + 78 * i;
      b.ripple(x, y, 23 + i * 13);
      stone(b, x, y, 0.38 + f * 0.63, -0.1);
    }
    b.blade(1098, 868, -2.7, 323, 38, 90);
    b.blade(1046, 884, -1.95, 330, 32, -77, true);
  },
  // 既济 · 水上浮灯
  63(b) {
    b.water(326, 556, 805, 367, '#205366');
    b.hills(400, 311, 710, 351, '#345268');
    b.cloud(925, 337, 1.3);
    b.ripple(719, 739, 198);
    for (const [x, y, s] of [
      [939, 575, 0.39],
      [489, 610, 0.46],
      [725, 746, 1.37],
    ])
      b.local(x, y, 0, s, () => {
        b.oval(0, 10, 114, 10, '#c359295f');
        b.draw(
          'M-21 -128Q-43 -150 -4 -243Q-7 -205 16 -188Q45 -138 4 -124Z',
          b.grad(0, -246, 0, -112, '#b23617', '#ed7130', '#fce583'),
          gold,
        );
        b.draw('M-12 -120Q-22 -141 3 -181Q23 -140 8 -120Z', '#fff6c1');
        b.draw(
          'M-44 -129H45V-35H-44Z',
          b.grad(-43, 0, 44, 0, '#b84f2a', '#ffb86b', '#ffedbd', '#c47b4a'),
        );
        for (let t = -3; t <= 3; t++)
          b.local(t * 9, -9, t * 0.405, 1, () => {
            b.draw(
              'M0 1Q-69 -26 0 -135Q69 -36 0 1Z',
              b.grad(0, -124, 0, 1, '#fff9db', t % 2 ? '#e5896a' : '#f6bc88', '#ac322d'),
              gold,
            );
            for (let j = -4; j <= 4; j++) b.vein('#fff9db99', 0.72, 0, -5, j * 12, -43, 0, -128);
          });
        for (let k = 0; k < 32; k++)
          b.oval(b.rnd(-69, 72), b.rnd(17, 107), b.rnd(4, 30), 1.15, '#d0824091');
      });
  },
  // 小畜 · 密云不雨，长风卷云
  9(b) {
    b.sun(784, 389, 182, '#cf8d42');
    b.hills(388, 547, 700, 307, '#466d73');
    winds(b, 484, 213);
    b.cloud(564, 377, 1.9);
    b.cloud(824, 461, 2.33);
    b.cloud(538, 553, 1.06);
    b.local(284, 148, -0.08, 0.74, b.bamboo);
    for (let j = 0; j < 4; j++) {
      const y = 760 + j * 15;
      b.draw(
        'M336 ' + y + 'Q469 ' + (y + 42) + ' 673 ' + (y - 27) + 'T1102 ' + (y - 117),
        undefined,
        j % 2 ? '#fffcde90' : '#c49952be',
        2.1,
      );
    }
  },
  // 观 · 风行地上，登楼远眺
  20(b) {
    b.sun(868, 357, 132);
    b.hills(372, 398, 706, 390);
    b.cloud(761, 495, 1.22);
    winds(b, 400, 125);
    b.water(437, 674, 653, 195);
    b.local(628, 499, 0, 1.18, () => {
      for (let k = 0; k < 2; k++)
        b.local(0, k * 113, 0, 1 + k * 0.14, () => {
          for (const x of [-74, 0, 74]) b.draw('M' + x + ' -3h12v115h-12Z', '#963b26', gold, 2);
          b.draw('M-110 113H116 M-92 85H99', undefined, '#7d4626', 7);
          for (let i = -8; i <= 8; i++) b.vein(gold, 2, 11 * i, 84, 11 * i, 96, 11 * i, 112);
          b.draw(
            'M-161 -36Q-85 -11 0 -103Q85 -11 161 -36Q120 10 76 9H-77Q-136 5 -161 -36',
            b.grad(0, -81, 0, 10, '#89a38a', '#285954', ink),
            gold,
            3,
          );
          for (let i = -14; i <= 14; i++) b.vein('#e9c87599', 1.7, 0, -99, i * 5, -24, i * 9, -18);
          b.draw('M-151 -31Q-128 13 -51 0H58Q129 12 154 -33', undefined, '#c89b50', 3);
          b.oval(0, -105, 8, 16, gold);
        });
    });
    stone(b, 589, 832, 1.73);
    grains(b, 1008, 875, 0.09, 0.54);
    grains(b, 1108, 883, -0.08, 0.73);
    b.blade(1086, 883, -2.96, 321, 24, 64, true);
    b.blade(1081, 901, -2.61, 286, 25, 35);
  },
  // 家人 · 风自火出，檐下双灯
  37(b) {
    b.hills(451, 534, 647, 372);
    b.cloud(480, 606, 0.97);
    b.draw(
      'M425 236Q469 339 695 254L1105 68V308Q574 507 425 236',
      b.grad(0, 228, 47, 374, '#839388', '#305a59', '#143430'),
      gold,
      3,
    );
    for (let k = 0; k < 23; k++) {
      const x = 502 + k * 26,
        y = 320 - (x - 631) * 0.385;
      b.vein(
        '#ffd993ce',
        2,
        Math.max(463, x - 117),
        Math.min(305, y - 61),
        x - 58,
        Math.min(370, y + 1),
        x,
        Math.min(368, y + 10),
      );
      b.oval(x, Math.min(368, y + 10), 6, 5, gold);
    }
    b.draw(
      'M461 305Q632 397 1114 234V269Q665 457 478 351Z',
      b.grad(581, 314, 625, 393, ink, '#af592e', ink),
      gold,
      2,
    );
    b.draw('M490 348Q654 417 1121 241', undefined, '#753422', 18);
    b.draw('M490 344Q654 413 1121 237', undefined, gold, 3);
    lantern(b, 611, 610, 1.2);
    lantern(b, 911, 485, 0.82);
    b.local(665, 564, 0.05, 0.42, b.plum);
  },
  // 益 · 风雷相助，新花引蜂
  42(b) {
    shower(b, -0.36);
    winds(b, 660, 193);
    const { local, draw, grad, vein, oval, blade } = b;
    b.stem('M1139 874Q806 867 548 259 M777 642Q865 604 944 352 M804 683Q600 601 426 700', 16);
    for (const [x, y, a] of [
      [745, 580, -1.47],
      [556, 675, 2.4],
      [742, 609, -2.85],
      [906, 766, -0.89],
      [890, 747, 2.92],
      [904, 488, -0.86],
      [873, 511, -1.81],
    ])
      blade(x, y, a, 211, 58, -45);
    for (const [x, y, s] of [
      [604, 411, 1.38],
      [924, 383, 0.92],
      [487, 682, 0.73],
      [550, 277, 0.68],
    ]) {
      local(x, y, 0, s, () => {
        for (let k = 0; k < 11; k++)
          local(0, 0, k * 2.4, 1 - k * 0.039, () => {
            draw(
              'M0 0C-15 -25 -91 -96 -38 -119Q-21 -138 0 -122Q16 -142 40 -120Q85 -85 0 0Z',
              grad(0, -130, 1, 0, '#fff0ce', '#ed7865', '#963c33'),
              '#bf5c37',
              1.2,
            );
            for (let i = -6; i <= 6; i++) vein('#fff5daad', 0.82, 0, 0, i * 3, -80, i * 6, -113);
          });
        for (let i = 0; i < 57; i++) {
          const r = b.rnd(5, 35);
          oval(Math.sin(i * 2.4) * r, Math.cos(i * 2.4) * r, 2.2, 5, '#ffe187', i);
        }
      });
    }
    for (const [x, y, s] of [
      [758, 237, 1.4],
      [909, 633, 0.96],
    ])
      local(x, y, -0.36, s, () => {
        oval(0, 0, 24, 12, ink);
        oval(-6, 0, 17, 12, '#daa137');
        for (let i = 0; i < 3; i++) vein(ink, 4, -19 + i * 10, -9, -13 + i * 10, 0, -19 + i * 10, 9);
        oval(-28, 0, 10, 10, ink);
        for (const k of [1, -1]) oval(4, -16 * k, 25, 10, '#fffae6cb', -k * 0.64);
      });
  },
  // 渐 · 鸿雁依次飞过山峦
  53(b) {
    b.sun(874, 346, 140, '#c06540');
    b.hills(370, 401, 761, 424, '#446863');
    b.hills(483, 623, 635, 279, '#295153');
    b.cloud(791, 662, 1.67);
    goose(b, 587, 422, 0.19, 1.11);
    goose(b, 885, 554, 0.28, 0.66);
    goose(b, 965, 718, 0.26, 0.41);
  },
  // 涣 · 风行水上，木舟扬帆
  59(b) {
    const { vein, grad, draw } = b;
    b.sun(530, 465, 108);
    b.hills(376, 488, 698, 250);
    b.water(316, 638, 793, 323);
    winds(b, 400, 207);
    for (const [x, y, s] of [
      [705, 215, 1],
      [902, 419, 0.55],
    ]) {
      b.local(x, y, 0, s, () => {
        vein('#523e2f', 8, 0, 0, 0, 244, 0, 549);
        draw(
          'M0 56Q-228 204 -192 446L117 408Q99 188 0 56',
          grad(-190, 0, 101, 80, '#8a3724', '#ce5429', '#f59b43', '#ba3b1e'),
          gold,
          2,
        );
        for (let i = 0; i < 9; i++) {
          const f = i / 9;
          vein(
            '#643522',
            3,
            -195 * (f * f * 0.11 + Math.sin(f * 1.85)),
            65 + 380 * f,
            12,
            43 + 377 * f,
            113 * Math.sqrt(f),
            65 + 348 * f,
          );
        }
        draw('M0 6C-73 -8 -56 35 -159 13Q-93 60 1 34Z', '#a43222', gold);
        vein('#eacd8cb3', 2, 2, 41, 2, 253, 2, 443);
      });
    }
    b.ripple(744, 797, 215);
    skiff(b, 746, 779, 1.55);
  },
  // 中孚 · 鸣鹤在阴，其子和之
  61(b) {
    b.sun(865, 357, 132, '#c6773b');
    b.water(361, 465, 813, 454);
    b.local(204, 418, 0, 0.56, b.koi);
    b.local(339, 32, 0.035, 0.62, b.cranes);
    b.local(606, 455, 0, 0.47, b.reeds);
    b.ripple(944, 822, 42);
  },
};
