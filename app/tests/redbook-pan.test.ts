import { describe, expect, it } from 'vitest';
import { kingWenToBinary } from '../src/engine/kingWen';
import { calculatePan } from '../src/redbook/pan';

const xiaoXu = [7, 9, 7, 8, 7, 7];

describe('听爻 · 六爻排盘', () => {
  // 《卜筮正宗》巽宫的风天小畜和风火家人，兼核对辰下伏酉。
  // https://yimatrix.com/hans/academy/books/22/chapter/3745
  // 香港天文台 2024 年 2 月月历，29 日为癸亥。
  // https://www.hko.gov.hk/en/gts/astron2024/files/2024cal02.pdf
  it('风天小畜九二动，排出家人的二爻。六神自初爻起，显示从上爻起', () => {
    expect(calculatePan(xiaoXu, '2024-02-29T11:00')).toEqual({
      palace: '巽宫属木 · 一世',
      summary: '甲辰年 丙寅月 癸亥日 戊午时\n月建寅 · 日辰亥 · 旬空子丑',
      rows: [
        '上九  白虎  兄弟辛卯木',
        '九五  螣蛇  子孙辛巳火',
        '六四  勾陈  妻财辛未土  应',
        '九三  朱雀  妻财甲辰土  伏神官鬼辛酉金',
        '九二  青龙  兄弟甲寅木  动化妻财己丑土',
        '初九  玄武  父母甲子水  世',
      ],
    });
  });

  // Independent King Wen lookup to check the inverse bit-flip derivation.
  // https://uaya.org/zh/learn/iching/advanced-studies/wen-wang-gua/hexagram-skeleton/eight-palaces/
  const palaces = {
    乾金: [1, 44, 33, 12, 20, 23, 35, 14],
    坎水: [29, 60, 3, 63, 49, 55, 36, 7],
    艮土: [52, 22, 26, 41, 38, 10, 61, 53],
    震木: [51, 16, 40, 32, 46, 48, 28, 17],
    巽木: [57, 9, 37, 42, 25, 21, 27, 18],
    离火: [30, 56, 50, 64, 4, 59, 6, 13],
    坤土: [2, 24, 19, 11, 34, 43, 5, 8],
    兑金: [58, 47, 45, 31, 39, 15, 62, 54],
  };
  it.each(Object.entries(palaces))('%s八卦的卦宫、世应、飞伏与静卦', (palace, ids) => {
    ids.forEach((id, index) => {
      const values = [...kingWenToBinary(id)].map((bit) => bit === '1' ? 7 : 8);
      const chart = calculatePan(values, null);
      const stage = ['本宫', '一世', '二世', '三世', '四世', '五世', '游魂', '归魂'][index];
      expect(chart.palace).toBe(`${palace[0]}宫属${palace[1]} · ${stage}`);
      const fromBottom = [...chart.rows].reverse();
      const host = [6, 1, 2, 3, 4, 5, 4, 3][index];
      expect(fromBottom.findIndex((row) => row.includes('世')) + 1).toBe(host);
      expect(fromBottom.findIndex((row) => row.includes('应')) + 1).toBe(host <= 3 ? host + 3 : host - 3);
      const text = chart.rows.join('\n');
      expect(text).not.toContain('动化');
      expect(new Set(text.match(/兄弟|妻财|子孙|父母|官鬼/g)).size).toBe(5);
      if (stage === '本宫') expect(text).not.toContain('伏神');
    });
  });

  it('六爻全动时取变卦纳甲、原卦宫五行，时间不详不猜六神', () => {
    const chart = calculatePan([9, 9, 9, 9, 9, 9], null);
    expect(chart.summary).toContain('起卦时间不详');
    expect(chart.rows).toEqual([
      '上九  父母壬戌土  世  动化兄弟癸酉金',
      '九五  兄弟壬申金  动化子孙癸亥水',
      '九四  官鬼壬午火  动化父母癸丑土',
      '九三  父母甲辰土  应  动化妻财乙卯木',
      '九二  妻财甲寅木  动化官鬼乙巳火',
      '初九  子孙甲子水  动化父母乙未土',
    ]);
  });

  it('两爻动只标变化处，两个动爻都用同一个完整变卦', () => {
    const chart = calculatePan([6, 6, 8, 8, 8, 8], null);
    expect(chart.rows.filter((row) => row.includes('动化'))).toEqual([
      '六二  父母乙巳火  动化官鬼丁卯木',
      '初六  兄弟乙未土  动化父母丁巳火',
    ]);
  });

  it('子初换日会同时更新日干、旬空与六神，午夜不再变化', () => {
    const before = calculatePan(xiaoXu, '2024-02-29T22:59');
    const after = calculatePan(xiaoXu, '2024-02-29T23:00');
    expect(before.summary).toContain('癸亥日');
    expect(before.rows[5]).toContain('玄武');
    expect(after.summary).toContain('甲子日 甲子时');
    expect(after.summary).toContain('旬空戌亥');
    expect(after.rows[5]).toContain('青龙');
    expect(after).toEqual(calculatePan(xiaoXu, '2024-03-01T00:00'));
  });

  // Hong Kong Observatory, 4 February 2026 04:02 (UTC+8).
  // https://www.hko.gov.hk/en/gts/astron2026/files/HKO_almanac_2026.pdf#page=7
  it('立春交节前后按北京时间换年与换月', () => {
    expect(calculatePan(xiaoXu, '2026-02-04T04:01').summary).toContain('乙巳年 己丑月 己酉日');
    expect(calculatePan(xiaoXu, '2026-02-04T04:03').summary).toContain('丙午年 庚寅月 己酉日');
  });

  it('拒绝未投满、越界爻值和无效的日期时间', () => {
    for (const bad of [[6], [6, 6, 6, 6, 6, 5], [6, 7, 8, 9, 7, 10], Array<number>(6)]) {
      expect(() => calculatePan(bad, null)).toThrow(RangeError);
    }
    for (const at of ['', '2026-02-29T12:00', '2025-12-01T24:00', '2026-01-01T00:00Z']) {
      expect(() => calculatePan(xiaoXu, at)).toThrow(RangeError);
    }
  });
});
