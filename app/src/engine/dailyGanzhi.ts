import todayData from '../data/today.json';

export interface DailyGanzhi {
  dateLabel: string;
  ganzhiZh: string;
  stemZh: string;
  branchZh: string;
  pinyin: string;
  elementalPair: string;
  climate: string;
  leanInto: string;
  holdBack: string;
}

const STEMS_ORDER = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
const BRANCHES_ORDER = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

const STEMS = todayData.stems as Record<
  string,
  {
    pinyin: string;
    polarity: string;
    element: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
    climate: string;
    leanInto: string;
    holdBack: string;
  }
>;

const BRANCHES = todayData.branches as Record<
  string,
  {
    pinyin: string;
    element: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
  }
>;

/** Day offset within the 60-day sexagenary cycle (0-59), the shared deterministic
 * seed for everything date-derived on the Today page. */
export function getDailyCycleIndex(date = new Date()): number {
  const days = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return (((days + 17) % 60) + 60) % 60;
}

/** Compute the daily sexagenary cycle (干支) purely via UTC day offset, avoiding tyme4ts in the initial bundle. */
export function getDailyGanzhi(date = new Date()): DailyGanzhi {
  const idx = getDailyCycleIndex(date);
  const stemZh = STEMS_ORDER[idx % 10];
  const branchZh = BRANCHES_ORDER[idx % 12];
  const stemMeta = STEMS[stemZh];
  const branchMeta = BRANCHES[branchZh];

  const dateLabel = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);

  return {
    dateLabel,
    ganzhiZh: `${stemZh}${branchZh}`,
    stemZh,
    branchZh,
    pinyin: `${stemMeta.pinyin} ${branchMeta.pinyin}`,
    elementalPair: `${stemMeta.polarity} ${stemMeta.element} over ${branchMeta.element}`,
    climate: stemMeta.climate,
    leanInto: stemMeta.leanInto,
    holdBack: stemMeta.holdBack,
  };
}
