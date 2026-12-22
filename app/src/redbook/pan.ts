import { EarthBranch, Element, SolarTime } from 'tyme4ts';
import { buildHexagram } from '../engine/cast';
import type { YaoValue } from '../types';

/** Store these strings with the reading so its calendar and chart never drift on replay. */
export interface Pan {
  palace: string;
  summary: string;
  rows: string[]; // Display order, 上爻 to 初爻
}

// 《卜筮正宗》纳甲装卦歌、安世应诀、六兽歌。All bit strings run from 初爻 upward.
// https://www.taiyi.me/book/index?id=214250455588933
// https://mingge.org/compendium/liuyao/method
interface Trigram {
  name: string;
  element: string;
  stems: string; // inner, outer
  branches: string; // inner 1–3, outer 4–6
}

const TRIGRAMS: Record<string, Trigram> = {
  '111': { name: '乾', element: '金', stems: '甲壬', branches: '子寅辰午申戌' },
  '010': { name: '坎', element: '水', stems: '戊戊', branches: '寅辰午申戌子' },
  '001': { name: '艮', element: '土', stems: '丙丙', branches: '辰午申戌子寅' },
  '100': { name: '震', element: '木', stems: '庚庚', branches: '子寅辰午申戌' },
  '011': { name: '巽', element: '木', stems: '辛辛', branches: '丑亥酉未巳卯' },
  '101': { name: '离', element: '火', stems: '己己', branches: '卯丑亥酉未巳' },
  '000': { name: '坤', element: '土', stems: '乙癸', branches: '未巳卯丑亥酉' },
  '110': { name: '兑', element: '金', stems: '丁丁', branches: '巳卯丑亥酉未' },
};

// Positions flipped relative to the palace's pure hexagram. 游魂 restores line 4,
// 归魂 also restores the lower trigram. 世 and 应 are three lines apart.
const STAGES = [
  { name: '本宫', flips: '', host: 6 },
  { name: '一世', flips: '1', host: 1 },
  { name: '二世', flips: '12', host: 2 },
  { name: '三世', flips: '123', host: 3 },
  { name: '四世', flips: '1234', host: 4 },
  { name: '五世', flips: '12345', host: 5 },
  { name: '游魂', flips: '1235', host: 4 },
  { name: '归魂', flips: '5', host: 3 },
];

function findPalace(binary: string) {
  for (const stage of STAGES) {
    const pure = [...binary].map((bit, i) =>
      stage.flips.includes(String(i + 1)) ? (bit === '1' ? '0' : '1') : bit,
    ).join('');
    if (pure.slice(0, 3) === pure.slice(3)) {
      return { pure, root: TRIGRAMS[pure.slice(0, 3)], stage };
    }
  }
  throw new Error('无法确定卦宫');
}

const SPIRITS = ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'];
const FIRST_SPIRIT = [0, 0, 1, 1, 2, 3, 4, 4, 5, 5]; // 日干 甲…癸

/** Beijing wall time (UTC+8), solar-term months, 立春 year, 23:00 day boundary.
 * Parse components directly so the browser's local timezone cannot shift an old reading.
 */
function calendar(at: string | null) {
  if (at === null) {
    return { summary: '起卦时间不详，干支、月建、日辰、旬空和六神未排', firstSpirit: null };
  }
  const parts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(at);
  if (!parts) throw new RangeError('请核对起卦日期和时间');
  const [year, month, day, hour, minute] = parts.slice(1).map(Number);
  try {
    const cycle = SolarTime.fromYmdHms(year, month, day, hour, minute, 0).getSixtyCycleHour();
    const date = cycle.getDay();
    const monthBranch = cycle.getMonth().getEarthBranch().getName();
    const dayBranch = date.getEarthBranch().getName();
    const empty = date.getExtraEarthBranches().map((branch) => branch.getName()).join('');
    const pillars = `${cycle.getYear()}年 ${cycle.getMonth()}月 ${date}日 ${cycle.getSixtyCycle()}时`;
    return {
      summary: `${pillars}\n月建${monthBranch} · 日辰${dayBranch} · 旬空${empty}`,
      firstSpirit: FIRST_SPIRIT[date.getHeavenStem().getIndex()],
    };
  } catch {
    throw new RangeError('请核对起卦日期和时间');
  }
}

// tyme4ts indexes the five elements in generating order 木火土金水.
// Same, I generate, I control, controls me, generates me.
const KIN = ['兄弟', '子孙', '妻财', '官鬼', '父母'];

function assignLine(binary: string, i: number, palaceElement: number) {
  const trigram = TRIGRAMS[i < 3 ? binary.slice(0, 3) : binary.slice(3)];
  const stem = trigram.stems[i < 3 ? 0 : 1];
  const branch = trigram.branches[i];
  const element = EarthBranch.fromName(branch).getElement();
  const kin = KIN[(element.getIndex() - palaceElement + 5) % 5];
  return { kin, label: kin + stem + branch + element.getName() };
}

function lineName(binary: string, i: number): string {
  const polarity = binary[i] === '1' ? '九' : '六';
  if (i === 0) return '初' + polarity;
  if (i === 5) return '上' + polarity;
  return polarity + '二三四五'[i - 1];
}

/** 6/7/8/9 from 初爻 to 上爻. at is YYYY-MM-DDTHH:mm in UTC+8 or null. */
export function calculatePan(lines: readonly number[], at: string | null): Pan {
  if (lines.length !== 6) throw new RangeError('需要六个爻值');
  const values = Array.from(lines, (value): YaoValue => {
    if (value !== 6 && value !== 7 && value !== 8 && value !== 9) {
      throw new RangeError('爻值只能是 6、7、8 或 9');
    }
    return value;
  });
  const { primaryBinary, relatingBinary } = buildHexagram(values);
  const { pure, root, stage } = findPalace(primaryBinary);
  const { summary, firstSpirit } = calendar(at);
  const element = Element.fromName(root.element).getIndex();
  const primary = values.map((_, i) => assignLine(primaryBinary, i, element));
  const present = new Set(primary.map((line) => line.kin));
  const rows = primary.map((line, i) => {
    const row = [lineName(primaryBinary, i)];
    if (firstSpirit !== null) row.push(SPIRITS[(firstSpirit + i) % 6]);
    row.push(line.label);
    if (i + 1 === stage.host) row.push('世');
    if (Math.abs(i + 1 - stage.host) === 3) row.push('应');

    // 伏神 fills only missing kin from the pure hexagram at the same position.
    // https://yimatrix.com/hans/academy/books/22/chapter/3745
    const hidden = assignLine(pure, i, element);
    if (!present.has(hidden.kin)) row.push('伏神' + hidden.label);

    // Use the changed trigram's 纳甲 but keep the original palace as the reference.
    // https://kaiyunlab.tw/cn/liuyao
    if (relatingBinary && primaryBinary[i] !== relatingBinary[i]) {
      row.push('动化' + assignLine(relatingBinary, i, element).label);
    }
    return row.join('  ');
  });
  return { palace: `${root.name}宫属${root.element} · ${stage.name}`, summary, rows: rows.reverse() };
}
