import { getDailyGanzhi, getHexagramById, kingWenToBinary, trigramsOf } from '../engine';
import { localizeHexagram } from '../i18n';
import type { AIContext, ReadingSchool } from './types';

export const READING_SCHOOLS: ReadingSchool[] = ['zhuxi', 'najia', 'meihua', 'modern'];

type FiveElement = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

const TRIGRAM_ELEMENT: Record<string, { zh: string; en: string; element: FiveElement }> = {
  '111': { zh: '乾·金', en: 'Qian (Metal)', element: 'Metal' },
  '000': { zh: '坤·土', en: 'Kun (Earth)', element: 'Earth' },
  '100': { zh: '震·木', en: 'Zhen (Wood)', element: 'Wood' },
  '010': { zh: '坎·水', en: 'Kan (Water)', element: 'Water' },
  '001': { zh: '艮·土', en: 'Gen (Earth)', element: 'Earth' },
  '011': { zh: '巽·木', en: 'Xun (Wood)', element: 'Wood' },
  '101': { zh: '离·火', en: 'Li (Fire)', element: 'Fire' },
  '110': { zh: '兑·金', en: 'Dui (Metal)', element: 'Metal' },
};

const ELEMENT_ZH_MAP: Record<FiveElement, string> = {
  Wood: '木',
  Fire: '火',
  Earth: '土',
  Metal: '金',
  Water: '水',
};

const GENERATES: Record<FiveElement, FiveElement> = {
  Wood: 'Fire',
  Fire: 'Earth',
  Earth: 'Metal',
  Metal: 'Water',
  Water: 'Wood',
};

const OVERCOMES: Record<FiveElement, FiveElement> = {
  Wood: 'Earth',
  Earth: 'Water',
  Water: 'Fire',
  Fire: 'Metal',
  Metal: 'Wood',
};

const YAO_POS_ZH = ['', '初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

export interface SchoolMeta {
  school: ReadingSchool;
  label: string;
  formula: string;
  focus: string;
}

export function computeZhuXiMeta(
  hexagramId: number,
  relatingId: number | undefined,
  changingLines: number[],
  locale: 'en' | 'zh',
): SchoolMeta {
  const count = changingLines.length;
  const sorted = [...changingLines].sort((a, b) => a - b);
  const staticLines = [1, 2, 3, 4, 5, 6].filter((p) => !sorted.includes(p));
  const label = locale === 'zh' ? '朱熹《易学启蒙》断卦法则' : 'Zhu Xi Classical Line-Weighting';

  if (count === 0) {
    return {
      school: 'zhuxi',
      label,
      formula:
        locale === 'zh'
          ? '零爻动（静卦）：专看本卦卦辞'
          : '0 moving lines (Static): Read Primary Hexagram Judgment',
      focus:
        locale === 'zh'
          ? `本卦第 ${hexagramId} 卦卦辞为唯一主轴。`
          : `Anchor the reading on Primary Hexagram #${hexagramId} Judgment.`,
    };
  }
  if (count === 1) {
    return {
      school: 'zhuxi',
      label,
      formula:
        locale === 'zh'
          ? `一爻动：以本卦${YAO_POS_ZH[sorted[0]]}爻辞为主断`
          : `1 moving line: Focus on Primary Line ${sorted[0]}`,
      focus:
        locale === 'zh'
          ? `变在${YAO_POS_ZH[sorted[0]]}，兼参本卦与变卦过渡趋势。`
          : `Prioritize Primary Line ${sorted[0]} while noting the shift toward #${relatingId ?? hexagramId}.`,
    };
  }
  if (count === 2) {
    return {
      school: 'zhuxi',
      label,
      formula:
        locale === 'zh'
          ? `二爻动：同参${YAO_POS_ZH[sorted[0]]}、${YAO_POS_ZH[sorted[1]]}，以上动爻（${YAO_POS_ZH[sorted[1]]}）为主`
          : `2 moving lines: Read Lines ${sorted[0]} & ${sorted[1]}, prioritizing Line ${sorted[1]}`,
      focus:
        locale === 'zh'
          ? `两处同时松动，重点落在较上的${YAO_POS_ZH[sorted[1]]}。`
          : `Upper moving Line ${sorted[1]} carries the primary emphasis.`,
    };
  }
  if (count === 3) {
    return {
      school: 'zhuxi',
      label,
      formula:
        locale === 'zh'
          ? '三爻动：占本卦与之卦卦辞（本卦为贞，之卦为悔）'
          : '3 moving lines: Weigh Primary Judgment (present) with Relating Judgment (outcome)',
      focus:
        locale === 'zh'
          ? `半数爻位转化：第 ${hexagramId} 卦为当下底色，第 ${relatingId ?? hexagramId} 卦为演化指向。`
          : `Half the structure shifts from #${hexagramId} (Zhen) toward #${relatingId ?? hexagramId} (Hui).`,
    };
  }
  if (count === 4) {
    return {
      school: 'zhuxi',
      label,
      formula:
        locale === 'zh'
          ? `四爻动：取之卦二静爻（${YAO_POS_ZH[staticLines[0]]}、${YAO_POS_ZH[staticLines[1]]}），以下静爻（${YAO_POS_ZH[staticLines[0]]}）为主`
          : `4 moving lines: Read Relating Hexagram static Lines ${staticLines[0]} & ${staticLines[1]}, prioritizing Line ${staticLines[0]}`,
      focus:
        locale === 'zh'
          ? `变数多于定数，反守之卦尚未动摇的${YAO_POS_ZH[staticLines[0]]}。`
          : `Anchor on the lower unchanging Line ${staticLines[0]} in Relating Hexagram #${relatingId ?? hexagramId}.`,
    };
  }
  if (count === 5) {
    return {
      school: 'zhuxi',
      label,
      formula:
        locale === 'zh'
          ? `五爻动：专看之卦唯一静爻（${YAO_POS_ZH[staticLines[0]]}）`
          : `5 moving lines: Read the single static Line ${staticLines[0]} in Relating Hexagram`,
      focus:
        locale === 'zh'
          ? `全局已近完成转化，聚焦之卦第 ${staticLines[0]} 爻的定锚点。`
          : `Look directly to Relating Hexagram #${relatingId ?? hexagramId} Line ${staticLines[0]}.`,
    };
  }

  // count === 6
  const special =
    hexagramId === 1
      ? locale === 'zh'
        ? '六爻全动 · 乾卦用九'
        : '6 moving lines · Qian Use of Nine'
      : hexagramId === 2
      ? locale === 'zh'
        ? '六爻全动 · 坤卦用六'
        : '6 moving lines · Kun Use of Six'
      : locale === 'zh'
      ? `六爻全动：全观之卦（第 ${relatingId ?? hexagramId} 卦）卦辞`
      : `6 moving lines: Read Relating Hexagram #${relatingId ?? hexagramId} Judgment`;
  return {
    school: 'zhuxi',
    label,
    formula: special,
    focus:
      locale === 'zh'
        ? '整体格局全面更替，宜以新局面（之卦）重新立身。'
        : `Complete structural turnover into #${relatingId ?? hexagramId}.`,
  };
}

export function computeMeihuaMeta(
  hexagramId: number,
  changingLines: number[],
  locale: 'en' | 'zh',
): SchoolMeta {
  const binary = kingWenToBinary(hexagramId);
  const { lower, upper } = trigramsOf(binary);
  const lowerInfo = TRIGRAM_ELEMENT[lower];
  const upperInfo = TRIGRAM_ELEMENT[upper];

  const hasLowerMove = changingLines.some((l) => l <= 3);
  const hasUpperMove = changingLines.some((l) => l >= 4);

  // Standard Meihua Ti-Yong rule: moving trigram is Yong, stationary trigram is Ti; default lower=Ti, upper=Yong.
  const tiIsUpper = hasLowerMove && !hasUpperMove;
  const ti = tiIsUpper ? upperInfo : lowerInfo;
  const yong = tiIsUpper ? lowerInfo : upperInfo;

  let relationZh = '';
  let relationEn = '';
  let nuanceZh = '';
  let nuanceEn = '';

  if (ti.element === yong.element) {
    relationZh = '体用比和';
    relationEn = 'Harmonious resonance (Bi He)';
    nuanceZh = '体卦与用卦五行同类，步调同频、阻力较小，适合稳步推进。';
    nuanceEn = 'Self (Ti) and circumstance (Yong) share the same element, supporting steady mutual alignment.';
  } else if (GENERATES[yong.element] === ti.element) {
    relationZh = '用生体（外势滋养内体）';
    relationEn = 'Yong nourishes Ti (Supportive)';
    nuanceZh = '外在环境与变动对自身形成滋养与助推，可顺势接住资源与时机。';
    nuanceEn = 'Circumstances feed and strengthen your position; receive support without forcing pace.';
  } else if (OVERCOMES[ti.element] === yong.element) {
    relationZh = '体克用（可成但需蓄力）';
    relationEn = 'Ti overcomes Yong (Effort yields headway)';
    nuanceZh = '自身能掌控并梳理局面，但需分清主次与投入节奏，避免急功近利。';
    nuanceEn = 'You hold agency over the situation, though progress rewards patient execution over haste.';
  } else if (GENERATES[ti.element] === yong.element) {
    relationZh = '体生用（精力外泄）';
    relationEn = 'Ti feeds Yong (Outward expenditure)';
    nuanceZh = '你在持续向外界付出精力或善意，注意守住核心边界，防止内耗与疲惫。';
    nuanceEn = 'Your energy is flowing outward toward the situation; protect focus and avoid over-extending.';
  } else {
    relationZh = '用克体（外势掣肘）';
    relationEn = 'Yong presses Ti (External friction)';
    nuanceZh = '外部条件当前处于挤压或检验位置，宜先退半步核查风险与边界，待势缓再行。';
    nuanceEn = 'External pressure is testing your stance; pause to reinforce boundaries before pressing ahead.';
  }

  const label = locale === 'zh' ? '梅花易数 · 体用五行生克' : 'Meihua Ti–Yong Five-Element Frame';
  const formula =
    locale === 'zh'
      ? `体卦：${ti.zh} / 用卦：${yong.zh} → ${relationZh}`
      : `Ti (Self): ${ti.en} / Yong (Action): ${yong.en} → ${relationEn}`;

  return {
    school: 'meihua',
    label,
    formula,
    focus: locale === 'zh' ? nuanceZh : nuanceEn,
  };
}

export function computeNaJiaMeta(
  hexagramId: number,
  changingLines: number[],
  locale: 'en' | 'zh',
  date = new Date(),
): SchoolMeta {
  const daily = getDailyGanzhi(date);
  const binary = kingWenToBinary(hexagramId);
  const { lower, upper } = trigramsOf(binary);
  const lowerInfo = TRIGRAM_ELEMENT[lower];
  const upperInfo = TRIGRAM_ELEMENT[upper];
  const label = locale === 'zh' ? '京房纳甲 · 干支卦气框架' : 'Jing Fang Na Jia · Daily Ganzhi & Trigrams';

  const movingZh =
    changingLines.length > 0 ? changingLines.map((l) => YAO_POS_ZH[l]).join('、') : '静卦无动爻';
  const movingEn =
    changingLines.length > 0 ? `Lines ${changingLines.join(', ')}` : 'Static (none)';

  return {
    school: 'najia',
    label,
    formula:
      locale === 'zh'
        ? `日辰 ${daily.ganzhiZh}（${ELEMENT_ZH_MAP[daily.elementalPair.split(' ')[1] as FiveElement] ?? ''}）· 上${upperInfo.zh} / 下${lowerInfo.zh} · 动爻：${movingZh}`
        : `Day ${daily.ganzhiZh} (${daily.pinyin}) · Upper ${upperInfo.en} / Lower ${lowerInfo.en} · Moving: ${movingEn}`,
    focus:
      locale === 'zh'
        ? `兼参当日干支「${daily.ganzhiZh}」与内外二卦五行生克，观察世应动静与时间窗口。`
        : `Cross-check today’s ${daily.ganzhiZh} (${daily.elementalPair}) against inner/outer trigram elements and moving positions.`,
  };
}

export function computeSchoolMeta(ctx: {
  hexagramId: number;
  relatingId?: number;
  changingLines: number[];
  school: ReadingSchool;
  locale: 'en' | 'zh';
  date?: Date;
}): SchoolMeta {
  if (ctx.school === 'zhuxi') {
    return computeZhuXiMeta(ctx.hexagramId, ctx.relatingId, ctx.changingLines, ctx.locale);
  }
  if (ctx.school === 'najia') {
    return computeNaJiaMeta(ctx.hexagramId, ctx.changingLines, ctx.locale, ctx.date);
  }
  if (ctx.school === 'meihua') {
    return computeMeihuaMeta(ctx.hexagramId, ctx.changingLines, ctx.locale);
  }
  return {
    school: 'modern',
    label: ctx.locale === 'zh' ? '现代理性 · 处境反思镜' : 'Modern Decision Mirror',
    formula:
      ctx.locale === 'zh'
        ? '锚定可控动作、边界与 7–30 天可验证一步'
        : 'Focus on controllable actions, boundaries, and a 7–30 day feedback loop',
    focus:
      ctx.locale === 'zh'
        ? '不预设宿命结论，把卦象当作校准注意力、情绪与决策节奏的反光镜。'
        : 'Use the hexagram as an observational mirror for attention, timing, and practical next steps.',
  };
}

/** Deterministic local multi-school synthesis when remote AI_API_KEY is not yet configured. */
export function buildSchoolFallbackReading(ctx: AIContext): string {
  const school = ctx.school ?? 'zhuxi';
  const rawPrimary = getHexagramById(ctx.hexagramId);
  const primary = rawPrimary ? localizeHexagram(rawPrimary, ctx.locale) : undefined;
  const rawRelating = ctx.relatingId ? getHexagramById(ctx.relatingId) : undefined;
  const relating = rawRelating ? localizeHexagram(rawRelating, ctx.locale) : undefined;
  const meta = computeSchoolMeta({
    hexagramId: ctx.hexagramId,
    relatingId: ctx.relatingId,
    changingLines: ctx.changingLines,
    school,
    locale: ctx.locale,
  });

  if (!primary) {
    return ctx.locale === 'zh' ? meta.focus : meta.focus;
  }

  if (ctx.locale === 'zh') {
    const movingLinesText = ctx.changingLines
      .map((pos) => {
        const cl = primary.base.lines.find((l) => l.position === pos);
        const mod = primary.modern.lines?.find((l) => l.position === pos);
        return `· ${YAO_POS_ZH[pos]}（${cl?.zh ?? ''}）：${mod?.modern ?? '关注此处分寸与过渡节奏。'}`;
      })
      .join('\n');

    const relatingPart = relating
      ? `变卦走向第 ${relating.base.id} 卦「${relating.base.chineseName}」（${relating.modern.modernTitle}）：${relating.modern.oneLiner}`
      : '本卦六爻皆静，重点在于深化当下所站的位置，不必强求外在转向。';

    const anchors = primary.modern.actionAdvice
      ? `当下可做的一小步：顺势推进「${primary.modern.actionAdvice.leanInto}」；暂缓「${primary.modern.actionAdvice.stepBackFrom}」。`
      : `当下可做的一小步：${primary.modern.oneLiner}`;

    return [
      `【${meta.label}】${meta.formula}`,
      '',
      `1. 象理切入：${meta.focus}`,
      `本卦「${primary.base.chineseName}」（${primary.modern.modernTitle}）卦辞曰：「${primary.base.judgment.zh}」。${primary.modern.modernSummary || primary.modern.oneLiner}`,
      movingLinesText ? `\n2. 动爻观察：\n${movingLinesText}` : '',
      `\n3. 趋势与行动：${relatingPart}`,
      anchors,
    ]
      .filter(Boolean)
      .join('\n');
  }

  const movingLinesEn = ctx.changingLines
    .map((pos) => {
      const cl = primary.base.lines.find((l) => l.position === pos);
      const mod = primary.modern.lines?.find((l) => l.position === pos);
      return `· Line ${pos} (${cl?.legge ?? ''}): ${mod?.modern ?? 'Watch the pacing of this transition.'}`;
    })
    .join('\n');

  const relatingEn = relating
    ? `Shift toward #${relating.base.id} ${relating.base.pinyin} (${relating.modern.modernTitle}): ${relating.modern.oneLiner}`
    : 'Static structure with no moving lines — deepen the posture where you already stand rather than forcing a pivot.';

  const anchorsEn = primary.modern.actionAdvice
    ? `Practical step: Lean into "${primary.modern.actionAdvice.leanInto}" while stepping back from "${primary.modern.actionAdvice.stepBackFrom}".`
    : `Practical step: ${primary.modern.oneLiner}`;

  return [
    `[${meta.label}] ${meta.formula}`,
    '',
    `1. Structural Lens: ${meta.focus}`,
    `Primary #${primary.base.id} ${primary.base.pinyin} (${primary.modern.modernTitle}) — ${primary.modern.modernSummary || primary.modern.oneLiner}`,
    movingLinesEn ? `\n2. Moving Lines:\n${movingLinesEn}` : '',
    `\n3. Trajectory & Next Step: ${relatingEn}`,
    anchorsEn,
  ]
    .filter(Boolean)
    .join('\n');
}
