import { astro } from 'iztro';
import { SolarDay, SolarTime } from 'tyme4ts';
import todayData from '../data/today.json';
import type { BirthProfile } from '../types';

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

export interface PillarInfo {
  label: 'Year' | 'Month' | 'Day' | 'Hour';
  zh: string;
  stemZh: string;
  branchZh: string;
  stemPinyin: string;
  branchPinyin: string;
  stemElement: string;
  branchElement: string;
}

export interface BaziBlueprint {
  pillars: PillarInfo[];
  dayMasterZh: string;
  dayMasterLabel: string;
  dayMasterElement: string;
  archetypeSummary: string;
  elementCounts: Record<'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water', number>;
}

export interface ZiWeiBlueprint {
  soulStars: string[];
  soulStarsDisplay: string;
  bodyPalace: string;
  fiveElementsClass: string;
  archetypeNote: string;
}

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

const DAY_MASTER_ARCHETYPES: Record<string, string> = {
  甲: 'Yang Wood (Jia) resembles a tall tree: principled, direct, and energized when growing toward a clear horizon.',
  乙: 'Yin Wood (Yi) resembles climbing bamboo: adaptable, perceptive, and skilled at finding sunlit openings around obstacles.',
  丙: 'Yang Fire (Bing) resembles midday sun: warm, expressive, and natural at rallying rooms through candor.',
  丁: 'Yin Fire (Ding) resembles steady lantern light: observant, thoughtful, and brightest in focused craft or quiet counsel.',
  戊: 'Yang Earth (Wu) resembles mountain bedrock: dependable, grounded, and trusted to hold shape when pressure rises.',
  己: 'Yin Earth (Ji) resembles fertile garden soil: nurturing, practical, and skilled at cultivating steady systems.',
  庚: 'Yang Metal (Geng) resembles forged steel: decisive, fair-minded, and energized by clearing ambiguity.',
  辛: 'Yin Metal (Xin) resembles cut crystal: precise, discerning, and attentive to refinement and tone.',
  壬: 'Yang Water (Ren) resembles an open river: resourceful, strategic, and restless when boxed into rigid scripts.',
  癸: 'Yin Water (Gui) resembles morning mist: intuitive, reflective, and quick to sense undercurrents before others speak.',
};

const STAR_DISPLAY_NAMES: Record<string, string> = {
  ziwei: 'Zi Wei (Emperor)',
  empress: 'Zi Wei (Emperor)',
  tianji: 'Tian Ji (Advisor)',
  strategist: 'Tian Ji (Advisor)',
  taiyang: 'Tai Yang (Sun)',
  sun: 'Tai Yang (Sun)',
  wuqu: 'Wu Qu (Treasurer)',
  finance: 'Wu Qu (Treasurer)',
  tiantong: 'Tian Tong (Harmonizer)',
  fortunate: 'Tian Tong (Harmonizer)',
  lianzhen: 'Lian Zhen (Catalyst)',
  ambition: 'Lian Zhen (Catalyst)',
  tianfu: 'Tian Fu (Steward)',
  emperor: 'Tian Fu (Steward)',
  taiyin: 'Tai Yin (Moon)',
  moon: 'Tai Yin (Moon)',
  tanlang: 'Tan Lang (Explorer)',
  wolf: 'Tan Lang (Explorer)',
  jumen: 'Ju Men (Inquirer)',
  advocate: 'Ju Men (Inquirer)',
  tianxiang: 'Tian Xiang (Mediator)',
  minister: 'Tian Xiang (Mediator)',
  tianliang: 'Tian Liang (Mentor)',
  sage: 'Tian Liang (Mentor)',
  qisha: 'Qi Sha (Pioneer)',
  marshal: 'Qi Sha (Pioneer)',
  pojun: 'Po Jun (Reformer)',
  rebel: 'Po Jun (Reformer)',
};

function formatStarName(raw: string): string {
  const key = raw.toLowerCase().replace(/\s+/g, '');
  if (STAR_DISPLAY_NAMES[key]) return STAR_DISPLAY_NAMES[key];
  return raw
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (c) => c.toUpperCase());
}

export function getDailyGanzhi(date = new Date()): DailyGanzhi {
  const solar = SolarDay.fromYmd(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
  );
  const sixty = solar.getSixtyCycleDay().getSixtyCycle();
  const stemZh = sixty.getHeavenStem().getName();
  const branchZh = sixty.getEarthBranch().getName();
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

function makePillar(label: PillarInfo['label'], zh: string): PillarInfo {
  const stemZh = zh.charAt(0);
  const branchZh = zh.charAt(1);
  const stemMeta = STEMS[stemZh];
  const branchMeta = BRANCHES[branchZh];

  return {
    label,
    zh,
    stemZh,
    branchZh,
    stemPinyin: stemMeta?.pinyin ?? '',
    branchPinyin: branchMeta?.pinyin ?? '',
    stemElement: stemMeta?.element ?? 'Earth',
    branchElement: branchMeta?.element ?? 'Earth',
  };
}

export function computeBazi(profile: BirthProfile): BaziBlueprint {
  const [year, month, day] = profile.date.split('-').map(Number);
  const hasTime = Boolean(profile.time && /^\d{2}:\d{2}$/.test(profile.time));
  const [hour, minute] = hasTime ? profile.time!.split(':').map(Number) : [12, 0];

  const solarTime = SolarTime.fromYmdHms(year, month, day, hour, minute, 0);
  const eightChar = solarTime.getLunarHour().getEightChar();

  const pillars: PillarInfo[] = [
    makePillar('Year', eightChar.getYear().getName()),
    makePillar('Month', eightChar.getMonth().getName()),
    makePillar('Day', eightChar.getDay().getName()),
  ];

  if (hasTime) {
    pillars.push(makePillar('Hour', eightChar.getHour().getName()));
  }

  const elementCounts: BaziBlueprint['elementCounts'] = {
    Wood: 0,
    Fire: 0,
    Earth: 0,
    Metal: 0,
    Water: 0,
  };

  for (const p of pillars) {
    const sEl = STEMS[p.stemZh]?.element;
    const bEl = BRANCHES[p.branchZh]?.element;
    if (sEl) elementCounts[sEl] += 1;
    if (bEl) elementCounts[bEl] += 1;
  }

  const dayPillar = pillars[2];
  const dayStem = STEMS[dayPillar.stemZh];

  return {
    pillars,
    dayMasterZh: dayPillar.stemZh,
    dayMasterLabel: `${dayStem.polarity} ${dayStem.element} (${dayStem.pinyin})`,
    dayMasterElement: dayStem.element,
    archetypeSummary:
      DAY_MASTER_ARCHETYPES[dayPillar.stemZh] ??
      'Balanced elemental interplay shaped by steady reflection.',
    elementCounts,
  };
}

export function hourToChineseTimeIndex(hour: number): number {
  if (hour === 23) return 12;
  return Math.floor((hour + 1) / 2);
}

export function computeZiWei(profile: BirthProfile): ZiWeiBlueprint | null {
  if (!profile.time || !/^\d{2}:\d{2}$/.test(profile.time)) {
    return null;
  }
  const [hourStr] = profile.time.split(':');
  const hour = Number(hourStr);
  const timeIndex = hourToChineseTimeIndex(hour);
  const gender = profile.gender === 'male' ? 'male' : 'female';

  const astrolabe = astro.bySolar(profile.date, timeIndex, gender, true, 'en-US');
  const soulPalace = astrolabe.palaces.find((p) => p.name === 'soul');
  const majorNames = (soulPalace?.majorStars ?? []).map((s) => formatStarName(s.name));

  const starsDisplay =
    majorNames.length > 0 ? majorNames.join(' · ') : 'Open Palace (Borrowed Polarity)';

  const archetypeNote =
    majorNames.length > 0
      ? `Your Life Palace is anchored by ${starsDisplay} under a ${astrolabe.fiveElementsClass} temperament—pointing toward self-directed pattern building rather than following generic timelines.`
      : `An open Life Palace absorbs flexibility from surrounding palaces, giving you unusual range when shifting environments under ${astrolabe.fiveElementsClass}.`;

  return {
    soulStars: majorNames,
    soulStarsDisplay: starsDisplay,
    bodyPalace: astrolabe.body,
    fiveElementsClass: astrolabe.fiveElementsClass,
    archetypeNote,
  };
}
