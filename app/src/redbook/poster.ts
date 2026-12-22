import { orderLabel } from './order';
import { binaryToKingWen } from '../engine/kingWen';
import { brushes } from './art/brush';
import { scenes } from './art/scenes';
import { prints } from './art/prints';
import { shareCode } from './art/shareCode';

export function printFor(lines: readonly number[]) {
  return prints[binaryToKingWen(lines.map((n) => n % 2).join('')) - 1];
}

// Only explicitly shared fields reach this 3:4 folio. No timestamps or Echo data.
type Card = {
  name: string;
  verse: string;
  lines: number[];
  question?: string;
  showQr?: boolean;
  changed?: string | null;
};

type Paint = string | CanvasGradient;
const tau = Math.PI * 2;
const { sin, cos, PI } = Math;

export function paintCard(
  { name, verse, lines, question, changed, showQr = false }: Card,
  image?: HTMLImageElement,
  illustration?: HTMLImageElement,
  format: 'image/jpeg' | 'image/png' = 'image/jpeg',
): string {
  const canvas = document.createElement('canvas');
  const w = (canvas.width = 1080),
    h = (canvas.height = 1440);
  const c = canvas.getContext('2d', { alpha: false })!;
  const bits = lines.map((n) => n % 2).join('');
  const upper = bits.slice(3),
    lower = bits.slice(0, 3);
  let seed = 211 + Number.parseInt(bits, 2);
  // Stable even when a card is reopened on another day.
  function rnd(a = 0, b = 1) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return a + ((b - a) * seed) / 4294967296;
  }
  const ink = '#163d31',
    paper = '#faf4e7',
    gold = '#b38a44';
  c.fillStyle = paper;
  c.fillRect(0, 0, w, h);
  if (image?.naturalWidth) {
    // Keep only the plain paper and cast shadows, not the printed corner sprig.
    c.drawImage(
      image,
      0,
      image.naturalHeight * 0.215,
      image.naturalWidth,
      image.naturalHeight * 0.785,
      0,
      0,
      w,
      h,
    );
  }
  c.lineCap = c.lineJoin = 'round';
  function local(x: number, y: number, a: number, scale: number, draw: () => void) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(scale, scale);
    draw();
    c.restore();
  }
  function wash(gradient: CanvasGradient, colors: string[]) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function grad(x: number, y: number, x2: number, y2: number, ...colors: string[]) {
    return wash(c.createLinearGradient(x, y, x2, y2), colors);
  }
  function oval(x: number, y: number, r: number, t: number, fill: Paint, a = 0) {
    c.beginPath();
    c.ellipse(x, y, r, t, a, 0, tau);
    c.fillStyle = fill;
    c.fill();
  }
  function line(color: Paint, width: number, path: Path2D) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path);
  }
  function draw(d: string, fill?: Paint, outline?: Paint, width = 1) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (outline) line(outline, width, p);
    return p;
  }
  function vein(
    color: Paint,
    width: number,
    x: number,
    y: number,
    mx: number,
    my: number,
    ex: number,
    ey: number,
  ) {
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(mx, my, ex, ey);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function flecks(x: number, y: number, r: number, n: number) {
    for (let k = 0; k < n; k++) {
      const a = rnd(0, tau),
        d = rnd(0, r),
        s = rnd(0.3, 2.2);
      oval(
        x + d * cos(a),
        y + 0.6 * d * sin(a),
        s,
        s * rnd(0.25, 1.1),
        rnd() > 0.3 ? '#bd8b30a8' : '#fffacaac',
        a,
      );
    }
  }

  function background() {
    // Disc of dyed paper, lightly finished with a broken metallic contour.
    const color: Record<string, string> = {
      '111': '#e9cf89',
      '000': '#c4aa80',
      '100': '#8ba79c',
      '011': '#abc699',
      '010': '#76a29c',
      '101': '#e6a076',
      '001': '#8fa592',
      '110': '#8ba9ab',
    };
    const hue = color[lower],
      cx = 742,
      cy = 524,
      r = 346;
    const sun = grad(550, 185, 795, 856, hue + 'b0', hue + '46', hue + '10');
    oval(cx, cy, r, r, sun);
    for (const [start, end] of [
      [0.12, 1.34],
      [1.5, 2.18],
      [2.45, 3.05],
      [3.19, 4.45],
      [4.7, 5.43],
    ]) {
      c.beginPath();
      c.arc(cx, cy, r, start, end);
      c.lineWidth = 1.25;
      c.strokeStyle = '#b99247b8';
      c.stroke();
    }
    for (let k = 0; k < 410; k++) {
      const a = rnd(0, tau),
        rad = r + rnd(-2.4, 2.4);
      oval(cx + cos(a) * rad, cy + sin(a) * rad, rnd(0.4, 1.8), rnd(0.3, 1), '#c99f55b0', a + PI / 2);
    }
    flecks(447, 361, 87, 80);
    flecks(903, 813, 115, 100);
    if (upper !== lower) return;
    if (lower === '010' || lower === '110') {
      for (let j = 0; j < 15; j++) {
        const rad = 52 + j * 22;
        c.beginPath();
        c.ellipse(747, 755, rad, rad * 0.42, -0.12, rnd(0.1, 0.98), rnd(1.35, 4.3));
        c.lineWidth = rnd(0.5, 2);
        c.strokeStyle = j % 3 ? '#658e854f' : '#a7803c70';
        c.stroke();
      }
    } else if (lower === '000' || lower === '001') {
      for (let j = 0; j < 3; j++) {
        const hill = new Path2D();
        const base = 694 + j * 87;
        const height = lower === '001' ? 139 : 61;
        hill.moveTo(293, base + 120);
        let rise = rnd(0, 6);
        for (let x = 356; x < 1120; x += 3) {
          rise = 0.86 * rise + rnd(-4, 4);
          const d = x / 130 + j * 2;
          const taper = Math.max(0, 1 - (x - 356) / 204);
          hill.lineTo(
            x,
            base +
              rise +
              height * (sin(d) * 0.44 + 0.29 * cos(d * 2.8) + 0.08 * sin(d * 7) - (x - 640) * 0.0016) +
              taper * 135,
          );
        }
        hill.lineTo(1120, base + 120);
        hill.closePath();
        c.fillStyle = grad(0, base - height, 0, base + 91, hue + '94', hue + '00');
        c.fill(hill);
      }
    } else if (lower === '100') {
      for (let j = 0; j < 85; j++) {
        const x = rnd(455, 1160),
          y = rnd(133, 830);
        vein('#728e8849', rnd(0.45, 1.2), x, y, x - 24, y + 63, x - 57, y + 151);
      }
    } else {
      for (let j = 0; j < 8; j++) {
        const y = 735 + j * 12,
          wide = lower === '011' ? 124 : 62;
        draw(
          'M330 ' +
            y +
            ' C440 ' +
            (y + wide) +
            ' 550 ' +
            (y + wide) +
            ' 710 ' +
            (y - 10) +
            ' S980 ' +
            (y - wide) +
            ' 1140 ' +
            (y - 18),
          undefined,
          j % 3 ? '#c196493c' : '#bc914e80',
          1.1,
        );
      }
    }
  }

  // A tapered split wash for the two sides of a bamboo leaf and its silk veins.
  function blade(
    x: number,
    y: number,
    angle: number,
    length: number,
    breadth: number,
    bend: number,
    light = false,
  ) {
    local(x, y, angle, 1, () => {
      const b = breadth,
        d = length,
        a = bend;
      const shade = light ? ['#707331', '#b7ba59', '#d1c879'] : ['#143f33', '#47693c', '#93a546'];
      for (const side of [1, -1]) {
        const path = new Path2D();
        path.moveTo(0, 0);
        path.bezierCurveTo(d * 0.21, a * 0.46 + b * side, d * 0.41, a * 0.9 + b * 0.77 * side, d, 0);
        path.quadraticCurveTo(d * 0.5, a, 0, 0);
        c.fillStyle = grad(0, 0, d, 0, shade[0], shade[1], shade[2]);
        c.fill(path);
        if (side < 0) {
          c.fillStyle = '#fcf4b13a';
          c.fill(path);
        }
        line('#645d35a0', 0.8, path);
        for (let i = 0; i < 17; i++) {
          const t = rnd(0.05, 0.87);
          const veinPath = new Path2D();
          veinPath.moveTo(0, 0);
          veinPath.bezierCurveTo(
            d * 0.21,
            a * 0.46 + b * side * t,
            d * 0.41,
            a * 0.9 + b * 0.77 * side * t,
            d,
            0,
          );
          line(i % 2 ? '#dce68145' : '#233e2a40', rnd(0.4, 1.4), veinPath);
        }
      }
      vein('#f6d98f', 1.5, 0, 0, d * 0.5, a, d, 0);
    });
  }
  function stem(d: string, t: number) {
    draw(d, undefined, '#66502b', t);
    draw(d, undefined, '#92864d', t * 0.72);
    c.save();
    c.translate(-1, -1);
    draw(d, undefined, '#e9ca78', t * 0.23);
    c.restore();
  }
  function dew(x: number, y: number) {
    local(x, y, 0.14, 1, () => {
      draw(
        'M0 0 C-6 12 -20 29 -15 40 C-9 56 20 50 15 30 Q8 12 0 0',
        grad(-16, 13, 14, 31, '#536632', '#a3aa88aa', '#fffde6c0', '#f3f6eec0', '#425939'),
        '#405b39',
        1.3,
      );
      oval(-9, 30, 3, 6, '#fff', 0.26);
      oval(3, 41, 6, 3, '#fffef9');
    });
  }
  function bamboo() {
    stem('M1112 116 Q921 185 842 294 Q796 350 689 398', 14);
    stem('M874 252 Q798 219 729 239', 5);
    stem('M835 299 Q978 268 1038 176', 6);
    stem('M840 294 C816 446 861 505 751 599 L668 660', 8);
    stem('M823 414 L756 455', 5);
    for (const [x, y] of [
      [840, 295],
      [866, 266],
      [821, 413],
      [751, 598],
      [691, 398],
      [986, 174],
    ]) {
      draw('M' + (x - 9) + ' ' + (y - 10) + 'q9 1 18 17', undefined, '#695028', 5);
      draw('M' + (x - 7) + ' ' + (y - 10) + 'q8 1 17 15', undefined, '#efd590', 2);
    }
    blade(1005, 163, 2.84, 426, 47, 113);
    blade(1036, 176, 2.1, 331, 41, 28, true);
    blade(737, 237, 2.71, 359, 47, 66, true);
    blade(697, 394, 2.97, 362, 32, 46);
    blade(696, 399, 2.22, 316, 45, 64);
    blade(756, 454, 2.69, 299, 38, 21, true);
    blade(777, 571, 1.15, 343, 41, -91);
    blade(822, 416, 0.52, 364, 38, -113);
    blade(670, 657, 2.45, 367, 45, 83);
    dew(387, 887);
    blade(670, 656, 2.88, 321, 29, 38, true);
    blade(751, 598, 1.89, 200, 18, -24, true);
  }
  function plum() {
    draw(
      'M1120 172 L1001 224 930 297 842 365 696 417 562 573 704 436 855 385 966 311 985 328 1020 287 1110 266Z',
      grad(716, 230, 840, 438, '#8d6946', '#3d3025', '#695039'),
    );
    const twigs = [
      'M971 267Q881 196 790 215L708 156 Q635 159 566 149',
      'M823 380Q745 364 648 299L546 306 Q466 280 425 248',
      'M663 464Q612 489 522 469L443 512',
      'M1020 262Q913 412 917 466L920 585 Q815 740 759 759 L680 903',
      'M913 584Q846 566 787 604L661 712 514 761',
      'M857 676Q879 737 875 802L915 861',
    ];
    for (const [x, y, angle] of [
      [566, 149, -1],
      [425, 248, -0.84],
      [443, 512, -2.1],
      [680, 903, -2.38],
      [914, 861, -0.65],
      [515, 761, -2.2],
      [563, 572, -2.1],
    ]) {
      local(x, y, angle, 1, () => {
        draw('M0 7 L-7 -2 Q0 -25 8 -18 Q17 -15 8 0', '#a83e30', '#743923');
        oval(4, -8, 3, 6, '#ed8d76', 0.5);
        draw('M0 5 L8 -9 Q19 -17 16 -4 L3 6', '#987c3c', '#6e4e28');
      });
    }
    for (const d of twigs) {
      draw(d, undefined, '#4d4332', 5.6);
      draw(d, undefined, '#be864d89', 1.3);
    }
    function blossom(x: number, y: number, size: number, angle: number, bud = false) {
      local(x, y, angle, size, () => {
        const s = rnd(0, 1);
        oval(0, 0, 14, 13, '#9a4141');
        for (let i = 0; i < (bud ? 3 : 5); i++)
          local(0, 0, (tau * i) / 5, 1, () => {
            draw(
              'M0 0 Q-39 -18 -24 -46 Q-15 -55 0 -51 C23 -64 49 -13 0 0',
              grad(
                0,
                0,
                0,
                -51,
                '#a63d3e',
                s < 0.42 ? '#ef9881' : '#cb5554',
                s < 0.42 ? '#fff1dc' : '#ee9f8e',
              ),
              '#903d3e94',
              0.8,
            );
            for (let j = -2; j <= 2; j++) vein('#fff2dc4b', 1, 0, -1, 8 * j, -21, 7 * j, -46);
          });
        if (!bud) {
          oval(0, 0, 9, 9, '#87312a');
          for (let i = 0; i < 19; i++) {
            const a = rnd(0, tau),
              d = rnd(13, 24);
            vein('#ffe8a9', 1, 0, 0, cos(a) * d * 0.55, sin(a) * d * 0.2, cos(a) * d, sin(a) * d);
            oval(cos(a) * d, sin(a) * d, 2, 1.5, '#ffe488');
          }
        }
      });
    }
    const flowers = [
      [496, 288],
      [552, 306],
      [699, 165],
      [802, 217],
      [913, 306],
      [685, 428],
      [496, 472],
      [915, 444],
      [782, 614],
      [705, 670],
      [558, 750],
      [758, 775],
      [815, 723],
      [885, 793],
    ];
    for (const [x, y] of flowers) {
      blossom(x + rnd(-20, 25), y - 26, rnd(0.34, 0.6), rnd(0, tau), true);
      blossom(x, y, rnd(0.53, 0.96), rnd(0, tau));
      blossom(x + 40, y + 20, 0.43, rnd(0, tau));
    }
    for (let i = 0; i < 19; i++) {
      local(rnd(344, 885), rnd(503, 968), rnd(0, tau), rnd(0.24, 0.8), () => {
        draw('M0 0 Q-31 -11 -14 -28 Q9 -47 0 0', '#cb615389', '#9b31346f');
      });
    }
  }

  function maple() {
    stem('M1110 128 Q951 204 836 310 Q776 418 624 535 L573 667', 10);
    for (const [x, y, a, b, size, angle] of [
      [986, 200, 935, 325, 1.05, 0.43],
      [901, 258, 777, 216, 0.96, -1.1],
      [806, 352, 653, 375, 1.11, -1.65],
      [633, 527, 493, 550, 0.98, -1.03],
      [573, 666, 530, 735, 1, -0.47],
      [737, 431, 803, 541, 1.32, 0.35],
      [910, 293, 1002, 460, 0.78, 0.93],
      [694, 479, 641, 577, 0.76, 0.07],
      [777, 214, 586, 196, 0.54, -1.07],
    ]) {
      stem('M' + x + ' ' + y + ' L' + a + ' ' + b, 2.7);
      local(a, b, angle + PI / 2, size, () => {
        const scarlet = rnd() > 0.49;
        for (let j = -3; j <= 3; j++) {
          local(0, 0, j * 0.668, [1, 0.85, 0.65, 0.47][Math.abs(j)], () => {
            const col = grad(
              0,
              0,
              162,
              12,
              '#8a2417',
              scarlet ? '#b63e20' : '#da631e',
              scarlet ? '#da5a24' : '#e4a035',
            );
            draw(
              'M0 0 Q22 -26 58 -29 L54 -24 93 -29 84 -24 Q111 -21 139 -18 L127 -14 168 0 128 12 132 16 90 20 94 27 51 23 57 28 Q23 17 0 0',
              col,
              '#8f2b21',
              0.9,
            );
            vein('#eec683', 1.3, 0, 0, 81, -4, 167, 0);
            for (let m = 0; m < 8; m++) {
              const X = 16 + m * 13;
              for (const dir of [-1, 1])
                vein('#f6b05387', 0.86, X, -1, X + 17, dir * 11, X + 28, dir * rnd(12, 21));
            }
          });
        }
      });
    }
    for (let k = 0; k < 12; k++)
      oval(rnd(405, 965), rnd(693, 953), rnd(4, 10), rnd(1, 4), '#b5542277', rnd(0, tau));
  }
  function reeds() {
    for (const [x, y, d] of [
      [387, 327, 126],
      [524, 414, 69],
      [631, 169, 91],
      [754, 235, 72],
      [876, 348, 84],
      [489, 564, 62],
      [1034, 264, 98],
      [905, 483, 56],
    ]) {
      const ex = x + d,
        ey = y + d * 0.8;
      vein('#986d2d', 3, 1092, 1034, ex + 183, ey + 40, x, y);
      for (let k = 0; k < 9; k++) {
        const a = k / 9;
        const px = x + d * (a * 1.6 - 0.6 * a * a),
          py = y + d * (a * a);
        vein('#966329', 1.8, x, y, x + d * 0.7, y, px, py);
        for (let i = 0; i < 17; i++) {
          const h = rnd(-44, 42) * (1 - a * 0.5);
          const ox = px - 78 + rnd(-19, 21),
            oy = py + h - 15;
          const bright = rnd() > 0.51;
          vein(bright ? '#deb861' : '#b78d488e', 0.85, px, py, px - 34, py + h * 0.4, ox, oy);
          oval(ox, oy, rnd(7, 15), rnd(2, 4), bright ? '#e8c172' : '#bb8940', -0.016 - h * 0.012);
          vein('#eddb9a', 0.8, ox + 4, oy, ox - 8, oy + h * 0.2, ox - 34, oy + h * 0.35);
        }
      }
    }
    blade(1040, 960, -2.55, 663, 45, 102);
    blade(1080, 937, -1.81, 395, 30, -164, true);
    blade(1092, 997, -2.92, 572, 29, 201, true);
    blade(1046, 934, -2.35, 595, 35, 54);
    blade(891, 830, -3.05, 555, 27, 92);
  }
  function pine() {
    const wood = grad(1017, 461, 866, 231, '#3f3428', '#785538', '#ac8d66');
    draw(
      'M1093 197 L1043 238 984 324 964 326 949 369 897 421 826 451 706 430 605 479 518 629 421 688 549 649 647 521 711 464 878 506 961 455 1005 405 1088 376Z',
      wood,
      '#544b2b',
    );
    for (let i = 0; i < 32; i++) {
      const x = rnd(991, 1068);
      vein(
        i % 2 ? '#cea77255' : '#2f332044',
        rnd(0.7, 3),
        x + 24,
        rnd(264, 303),
        x - 39,
        rnd(327, 388),
        x - 68,
        rnd(399, 434),
      );
    }
    for (const d of [
      'M932 426Q801 251 689 239L564 272',
      'M744 448L631 315 528 317',
      'M957 447Q920 690 791 714L672 799',
      'M646 495L655 579 584 680',
      'M866 489L794 551 686 570',
    ])
      draw(d, undefined, '#533d2d', 12);
    for (const [x, y] of [
      [570, 275],
      [697, 237],
      [874, 343],
      [542, 339],
      [724, 403],
      [513, 536],
      [442, 694],
      [658, 793],
      [899, 674],
      [564, 667],
      [769, 585],
      [987, 429],
    ]) {
      for (let j = 0; j < 6; j++) {
        const px = x + rnd(-42, 49),
          py = y + rnd(-48, 35);
        vein('#533d2d', 4, x + 35, y + 12, px + 21, py, px, py);
        for (let k = 0; k < 49; k++) {
          const a = rnd(PI * 0.88, PI * 1.89),
            r = rnd(43, 112);
          const dx = cos(a) * r,
            dy = sin(a) * r;
          const color = rnd() > 0.77 ? '#b4a65aab' : rnd() > 0.35 ? '#24482ec4' : '#40623d9f';
          vein(color, rnd(0.5, 2.2), px, py, px + dx * 0.44, py + dy * 0.67, px + dx, py + dy);
        }
      }
    }
  }

  function ripple(x: number, y: number, r: number) {
    for (let k = 0; k < 6; k++) {
      c.beginPath();
      c.ellipse(
        x,
        y,
        r + k * 13,
        (r + k * 13) * 0.35,
        -0.1,
        rnd(0, tau) * 0.75,
        PI * 1.6 + rnd(0.04, 0.53),
      );
      c.strokeStyle = k % 2 ? '#bf91497f' : '#47736270';
      c.lineWidth = rnd(0.6, 1.2);
      c.stroke();
    }
  }

  function lotus() {
    ripple(680, 830, 120);
    for (const [x, y, w, a] of [
      [700, 535, 1, 0],
      [904, 349, 0.54, 0.41],
      [438, 657, 0.41, -0.35],
    ]) {
      vein('#345837', 7 * w, x, y, x + 23, y + 127, 702, 754);
      vein('#ae9a50', 2 * w, x + 2, y, x + 27, y + 127, 705, 754);
      local(x, y, a, w, () => {
        const closed = w < 0.7;
        function petal(theta: number, s: number, col: string) {
          local(0, 0, theta, s, () => {
            draw(
              'M0 0 C-109 -82 -31 -165 0 -211 C14 -167 114 -75 0 0',
              grad(17, -6, 12, -221, '#d2ab61', '#fff1d5', '#f9cfb3', col),
              '#a34f4170',
            );
            for (let j = -10; j < 10; j++) {
              const z = 2.96 * j;
              draw(
                'M0 0 C' + z * 1.9 + ' -80 ' + z + ' -171 0 -211',
                undefined,
                '#b4393467',
                rnd(0.4, 1.4),
              );
            }
          });
        }
        for (let j = -3; j <= 3; j++) petal(j * (closed ? 0.084 : 0.36), rnd(0.92, 1.24), '#ae493d');
        for (let j = -3; j <= 3; j++) petal(j * (closed ? 0.15 : 0.52), rnd(0.72, 1.1), '#da6955');
        for (let j = -2; j <= 2; j++) petal(j * (closed ? 0.24 : 0.65), rnd(0.45, 0.69), '#bc5452');
      });
    }
    for (const [x, y, sz] of [
      [892, 723, 1],
      [534, 756, 0.6],
    ]) {
      local(x, y, -0.28, sz, () => {
        const path = draw(
          'M5 6 L-96 -102 C-179 -123 -321 -97 -279 -47 C-307 8 -246 68 -166 84 Q-75 170 77 114 C231 160 330 84 288 43 C316 6 256 -78 172 -86 Q91 -126 -40 -114Z',
          grad(-140, 101, 77, -71, '#243c2c', '#3a694b', '#8d9848'),
          '#4c5f37',
        );
        c.save();
        c.clip(path);
        for (let k = 0; k < 38; k++) {
          const a = (k / 38) * tau;
          vein(
            '#ede4a281',
            1.15,
            0,
            0,
            143 * cos(a),
            42 * sin(a),
            374 * cos(a + 0.28),
            185 * sin(a + 0.3),
          );
        }
        c.restore();
        oval(79, 47, 14, 9, '#ebf2d6b4');
        oval(75, 43, 4, 2, '#fff');
      });
    }
  }
  function koi() {
    ripple(614, 408, 143);
    ripple(754, 754, 203);
    for (const [x, y, angle, s] of [
      [462, 730, -0.72, 1],
      [911, 386, 2.53, 0.79],
    ]) {
      local(x, y, angle, s, () => {
        const col = s === 1 ? '#bd4525' : '#274a43';
        const fin = grad(260, 115, 432, 180, col, col + '44');
        const tail = draw(
          'M246 95 Q329 154 440 134 Q403 179 328 176 Q409 189 434 254 Q330 220 246 95',
          fin,
          col + '99',
        );
        c.save();
        c.clip(tail);
        for (let j = 0; j < 15; j++) {
          vein(col + '77', 1, 272, 129, 323, 171, 406 + j * 1.2, 144 + 2 * j);
          vein(col + '77', 1, 260, 118, 340, 198, 379 + j * 3, 193 + j * 3);
        }
        c.restore();
        draw(
          'M81 30Q131 134 194 104Q153 63 157 44Z M97 -39Q177 -99 209 -45L146 -7Z',
          grad(112, -92, 154, 127, col + '36', col, col + '46'),
          col + '8a',
        );
        const p = draw(
          'M0 0C3 -38 90 -77 175 -54C240 -35 238 114 316 153C193 129 196 34 126 48C68 54 11 37 0 0',
          grad(121, 62, 204, -41, '#dab57e', '#fff9df', '#cda679'),
          col + 'a6',
        );
        c.save();
        c.clip(p);
        for (const [a, b, r] of [
          [45, -31, 37],
          [113, 18, 34],
          [165, -34, 38],
          [212, 69, 33],
          [260, 96, 16],
        ]) {
          for (let k = 0; k < 22; k++)
            oval(
              a + rnd(-r, r),
              b + rnd(-r * 0.5, r * 0.5),
              rnd(r * 0.29, r * 0.82),
              rnd(r * 0.29, r * 0.65),
              col + 'b3',
              rnd(0, tau),
            );
        }
        for (let j = 0; j < 14; j++)
          for (let k = 0; k < 19; k++) {
            const x = 84 + j * 12,
              y = k * 9 - 51 + 4 * (j % 2);
            vein('#fff7ca8e', 0.8, x, y, x + 5, y + 7, x + 13, y + 0.7);
          }
        c.restore();
        oval(21, 17, 6, 4, '#1c2419');
        oval(19, 16, 2, 2, paper);
        vein('#92542d', 1, 3, 6, -13, 11, -18, 38);
        vein('#92542d', 1, 5, -5, -18, -11, -22, -2);
      });
    }
  }

  function cranes() {
    for (const [x, y, s, a] of [
      [357, 525, 1, -0.16],
      [661, 829, 0.59, -0.23],
      [720, 221, 0.47, -0.11],
    ]) {
      local(x, y, a, s, () => {
        function wing(shape: string, pivotX: number, tipX: number, tipY: number) {
          draw(shape, grad(174, 0, tipX, tipY, '#f0dec0', '#fffef6', '#ded2ac'), '#b6925e', 1.5);
          for (let k = 0; k < 17; k++) {
            const f = k / 17,
              bx = tipX + f * 142,
              by = tipY + f * f * (tipY < 0 ? 136 : 17),
              px = pivotX + f * 43,
              py = tipY * 0.24;
            draw(
              'M' +
                px +
                ' ' +
                py +
                ' Q' +
                (bx + 31) +
                ' ' +
                by * 0.87 +
                ' ' +
                bx +
                ' ' +
                by +
                ' Q' +
                (bx - 14) +
                ' ' +
                by * 0.91 +
                ' ' +
                px +
                ' ' +
                py,
              grad(
                px,
                py,
                bx,
                by,
                '#fffef5',
                '#ede5d5',
                k < 6 ? '#fffdf2' : k < 11 ? '#666857' : '#173d37',
              ),
              '#b89d70',
              0.82,
            );
          }
        }
        wing('M220 6Q218 -80 280 -150Q300 -71 333 17Z', 264, 275, -196);
        draw('M315 15L584 49M315 22L551 57', undefined, '#363d31', 4);
        draw(
          'M170 17 Q258 -47 358 24Q275 58 170 33 Q107 24 38 8Q56 -14 90 5Q134 20 170 17',
          grad(174, -9, 190, 73, '#fffbea', '#fffdf7', '#ae9170'),
          '#726344',
          1.4,
        );
        draw('M83 5Q151 25 206 6Q161 48 85 16Q43 10 0 3Q53 -2 83 5', '#162f2b');
        oval(62, 2, 17, 6, '#a94431');
        oval(57, 8, 2, 2, '#fff8d5');
        wing('M187 23Q141 103 172 147Q230 115 313 34Z', 232, 147, 167);
        for (let i = 0; i < 7; i++) {
          const x = 299 + i * 12;
          draw(
            'M231 25Q289 20 ' +
              x +
              ' ' +
              (19 + i * 10) +
              'Q' +
              (x - 19) +
              ' ' +
              (54 + i * 6) +
              ' 231 25',
            '#20362e',
            '#76633d',
          );
        }
      });
    }
  }

  const ask = question?.replace(/\s+/g, ' ').trim() || '';
  const summary = verse.trim();

  // Ruled silk mount. Let the branches cross its top and right borders.
  c.lineWidth = 1.5;
  c.strokeStyle = '#b3945c94';
  c.strokeRect(38, 38, w - 76, h - 76);
  for (let i = 0; i < 4; i++) {
    local(i === 1 || i === 2 ? w - 38 : 38, i >= 2 ? h - 38 : 38, (i * PI) / 2, 1, () => {
      draw('M0 66V0H66M10 114V27H27V10H114M10 10V20H20V10Z', undefined, '#b18d50b8', 1.6);
    });
  }

  c.save();
  if (ask) {
    c.translate(64, -19);
    c.scale(0.94, 0.94);
  }
  if (illustration?.naturalWidth) {
    c.imageSmoothingQuality = 'high';
    const { naturalWidth, naturalHeight } = illustration;
    const scale = 770 / Math.max(naturalWidth, naturalHeight);
    const width = naturalWidth * scale;
    const height = naturalHeight * scale;
    c.drawImage(illustration, 669 - width / 2, 522 - height / 2, width, height);
  } else {
    background();
    const palette = brushes({
      c,
      local,
      grad,
      oval,
      line,
      draw,
      vein,
      rnd,
      flecks,
      blade,
      dew,
      stem,
      ripple,
      cranes,
      maple,
      plum,
      koi,
      lotus,
      pine,
      bamboo,
      reeds,
    });
    scenes[binaryToKingWen(bits)](palette);
  }
  c.restore();
  // Little patches of gilding and broken fibres are deliberately sparse.
  flecks(513, 871, 136, 78);
  for (const shade of ['#fff9df41', '#76613e15']) {
    const fibers = new Path2D();
    for (let i = 0; i < 1700; i++) {
      const x = rnd(0, w),
        y = rnd(0, h);
      fibers.moveTo(x, y);
      fibers.quadraticCurveTo(x + 2, y - 1, x + rnd(4, 12), y + rnd(-7, 6));
    }
    line(shade, 0.75, fibers);
  }

  const face = '"Noto Serif SC","Songti SC","STSong","SimSun",serif';
  const font = (px: number, weight = 500) => {
    c.font = weight + ' ' + px + 'px ' + face;
  };
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  function column(text: string, x: number, y: number, dy: number, color: string) {
    c.fillStyle = color;
    Array.from(text).forEach((ch, i) => c.fillText(ch, x, y + i * dy));
  }
  font(33);
  const folio = orderLabel(bits);
  column(folio, 97, 143, 43, '#925330');
  const start = folio.length * 43 + 148;
  vein(gold, 1.35, 97, start, 97, start + 51, 97, start + 102);
  oval(97, start + 110, 3, 3, gold);

  font(102);
  column(name, 194, 172, 122, ink);
  const bottom = 122 * name.length + 292;
  lines.forEach((value, i) => {
    const y = bottom - i * 21;
    c.fillStyle = ink;
    c.fillRect(137, y, value % 2 ? 114 : 47, 10);
    if (!(value % 2)) c.fillRect(204, y, 47, 10);
    if (value === 6 || value === 9) oval(269, y + 5, 5.5, 5.5, '#ad4631');
  });

  if (changed) {
    font(30);
    c.fillStyle = '#91502d';
    c.fillText('变卦', 194, bottom + 60);
    font(40, 600);
    c.fillStyle = ink;
    c.fillText(changed, 194, bottom + 108, 162);
  }

  // Two lines at most, with an explicit ellipsis when the question continues.
  function questionRows(max: number) {
    const width = (s: string) => c.measureText(s).width;
    const full = width(ask);
    if (full <= max) return [ask];
    const chars = Array.from(ask);
    let cut = 1,
      best = Infinity;
    // Balance short pairs. Keep closing punctuation with the preceding line
    // and prefer points between words when alphabetic text wraps.
    for (let i = 1; i < chars.length; i++) {
      const length = width(chars.slice(0, i).join(''));
      if (length > max) break;
      const prev = chars[i - 1],
        next = chars[i];
      let score = Math.abs(Math.min(full * 0.54, max) - length);
      if (/[，。、；：！？…」】）》.,!?;:%)]/.test(next)) score += max;
      if (/[a-z0-9]/i.test(prev) && /[a-z0-9]/i.test(next)) score += max / 3;
      if (/[，。？！]/.test(prev)) score -= 54;
      if (full <= max * 2 && full - length > max) score += max;
      if (score < best) {
        best = score;
        cut = i;
      }
    }
    const first = chars.slice(0, cut).join('').trim();
    const rest = chars.slice(cut).join('').trim();
    if (width(rest) <= max) return [first, rest];
    let tail = '';
    for (const ch of rest) {
      if (width(tail + ch + '…') > max) break;
      tail += ch;
    }
    if (/[a-z0-9]/i.test(rest[tail.length]) && /\s[a-z0-9]+$/i.test(tail)) {
      tail = tail.replace(/\s[a-z0-9]+$/i, '');
    }
    return [first, tail.trim() + '…'];
  }

  const dividingY = ask ? 952 : 1016;
  local(w / 2, dividingY, 0, 1, () => {
    draw('M-447 0H-37M37 0H447', undefined, '#af8b4ebe', 1.4);
    // A small, double-sided bamboo leaf knot.
    for (const a of [0, PI])
      local(0, 0, a, 1, () => {
        draw(
          'M-22 0C-15 -4 -8 -4 0 0Q-13 4 -22 0M-21 -13Q-8 -14 0 0Q-6 -7 -21 -13M-20 13Q-7 14 0 0Q-5 7 -20 13',
          gold,
        );
        oval(-32, 0, 2.2, 2.2, gold);
      });
  });
  font(58, 600);
  if (c.measureText(summary).width > 886) font(54, 600);
  c.fillStyle = ink;
  c.fillText(summary, w / 2 + 12, ask ? 1032 : 1122, 889);

  if (ask) {
    font(44);
    const rows = questionRows(758);
    const y = rows.length === 1 ? 1126 : 1104;
    const offset = (758 - Math.max(...rows.map((s) => c.measureText(s).width))) / 2;
    c.fillStyle = '#66543a';
    c.textAlign = 'left';
    rows.forEach((s, i) => {
      c.fillText(s, 216 + offset, y + i * 56);
    });
    c.textAlign = 'center';
    font(35);
    c.fillStyle = '#91502d';
    c.fillText('所问', 137 + offset, y);
    vein(gold, 1.4, 193 + offset, y - 17, 193 + offset, y, 193 + offset, y + 17);
  }
  const footerY = 1286;
  const lineEnd = showQr ? 802 : 987;
  const hairline = grad(310, 0, lineEnd, 0, '#b3915180', '#ae8744', '#b3915180');
  c.textAlign = 'left';
  vein(hairline, 1.25, 310, footerY, (310 + lineEnd) / 2, footerY, lineEnd, footerY);
  local(120, footerY, 0, 1, () => {
    draw(
      'M-27 0A27 27 0 1 1 27 0A27 27 0 1 1 -27 0M-22 0A22 22 0 1 1 22 0A22 22 0 1 1 -22 0M-7 -7H7V7H-7Z',
      undefined,
      gold,
      2,
    );
  });
  font(45, 600);
  c.fillStyle = ink;
  c.fillText('听 爻', 163, footerY);
  if (!showQr) return canvas.toDataURL(format, 0.93);

  // Leave four blank modules between the code and the text or corner ornament.
  const side = 136;
  const cell = side / shareCode.length;
  const top = footerY - side / 2;
  c.beginPath();
  shareCode.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '1') c.rect(988 - side + x * cell, top + y * cell, cell, cell);
    }
  });
  c.fill();
  return canvas.toDataURL(format, 0.93);
}
