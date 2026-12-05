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
    relationZh = '体用比和（顺遂平等）';
    relationEn = 'Harmonious resonance (Bi He — Favorable)';
    nuanceZh = '依梅花例，体用同气相求，主事体根基一致、阻滞少，所问之事按部就班即可推进。';
    nuanceEn = 'By Meihua rules, matching elements indicate low friction and mutual fit; steady execution is directly favored.';
  } else if (GENERATES[yong.element] === ti.element) {
    relationZh = '用生体（得助获益 · 吉）';
    relationEn = 'Yong nourishes Ti (Supportive — Favorable)';
    nuanceZh = '依梅花例，用神生助体卦，主外界条件与机缘增益己方，当果断承接、积极推进。';
    nuanceEn = 'By Meihua rules, external circumstance (Yong) directly strengthens Self (Ti); resources and timing favor advancing.';
  } else if (OVERCOMES[ti.element] === yong.element) {
    relationZh = '体克用（可成但费力 · 中平）';
    relationEn = 'Ti overcomes Yong (Achievable through effort)';
    nuanceZh = '依梅花例，体克用者可谋可成，但非垂手可得，须己方出面主导并投入实功方能定局。';
    nuanceEn = 'By Meihua rules, Self holds agency over circumstance; outcome is achievable but requires decisive direct effort rather than waiting.';
  } else if (GENERATES[ti.element] === yong.element) {
    relationZh = '体生用（内力外泄 · 宜节）';
    relationEn = 'Ti feeds Yong (Outward drain — Caution)';
    nuanceZh = '依梅花例，体生用主耗损与泄气，付出易多于回报，当前宜止损节流、不建议盲目加码。';
    nuanceEn = 'By Meihua rules, Ti drains toward Yong, signaling net expenditure; cut unreturned outlay rather than doubling down.';
  } else {
    relationZh = '用克体（外势掣肘 · 宜守）';
    relationEn = 'Yong presses Ti (Adverse constraint — Hold)';
    nuanceZh = '依梅花例，用克体主客观条件压制己方，强行推进易遇阻折，依例应以守静退避或改期为主。';
    nuanceEn = 'By Meihua rules, external circumstance presses against Self; forcing ahead invites setback—holding back or deferring is warranted.';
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
        ? `依京房《火珠林》及纳甲条例：取当日干支「${daily.ganzhiZh}」察日辰生扶冲合，合参上下二卦五行与动爻位置，直断世应强弱与成事节点。`
        : `Per Jing Fang Na Jia rules, weigh Day ${daily.ganzhiZh} (${daily.elementalPair}) against upper/lower trigram elements and moving lines to judge support vs restraint and timing.`,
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
        ? '锚定客观筹码、利弊边界与明确进退标准'
        : 'Assess concrete leverage, risk boundaries, and explicit go/hold criteria',
    focus:
      ctx.locale === 'zh'
        ? '不绕弯子、不作含糊折中，直接把原典象理拆解为可衡量的条件盈亏、取舍底线与时效节点。'
        : 'Skip vague hedging: translate classical structure into clear upside, downside limits, and concrete go/hold criteria.',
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
        return `· ${YAO_POS_ZH[pos]}（${cl?.zh ?? ''}）：${mod?.modern ?? '当依本爻辞意审慎应对。'}`;
      })
      .join('\n');

    const relatingPart = relating
      ? `变卦转向第 ${relating.base.id} 卦「${relating.base.chineseName}」（卦辞：「${relating.base.judgment.zh}」）：${relating.modern.oneLiner}`
      : '本卦六爻皆静，依例专以本卦卦辞定断，事态维持原有脉络，不主急剧改易。';

    const anchors = primary.modern.actionAdvice
      ? `取舍判语：依例宜行「${primary.modern.actionAdvice.leanInto}」，当止「${primary.modern.actionAdvice.stepBackFrom}」。`
      : `取舍判语：${primary.modern.oneLiner}`;

    return [
      `【${meta.label}】${meta.formula}`,
      '',
      `1. 条例定调：${meta.focus}`,
      `2. 经传原文：本卦第 ${primary.base.id} 卦「${primary.base.chineseName}」（${primary.modern.modernTitle}），卦辞曰「${primary.base.judgment.zh}」，象曰「${primary.base.image.zh}」。${primary.modern.modernSummary || primary.modern.oneLiner}`,
      movingLinesText ? `动爻直解：\n${movingLinesText}` : '',
      `3. 之卦与取舍：${relatingPart}`,
      anchors,
      '',
      '注：以上推演依传统易学典籍与符号规则析理，仅供参考，不构成医疗、法律、财务或心理专业建议。',
    ]
      .filter(Boolean)
      .join('\n');
  }

  const movingLinesEn = ctx.changingLines
    .map((pos) => {
      const cl = primary.base.lines.find((l) => l.position === pos);
      const mod = primary.modern.lines?.find((l) => l.position === pos);
      return `· Line ${pos} (${cl?.legge ?? ''}): ${mod?.modern ?? 'Follow the direct caution or direction in this line statement.'}`;
    })
    .join('\n');

  const relatingEn = relating
    ? `Relating Hexagram #${relating.base.id} ${relating.base.pinyin} (Judgment: "${relating.base.judgment.legge}"): ${relating.modern.oneLiner}`
    : 'Static hexagram (no moving lines): by rule, judge strictly by the Primary Judgment without assuming an external shift.';

  const anchorsEn = primary.modern.actionAdvice
    ? `Clear ruling: Favor "${primary.modern.actionAdvice.leanInto}"; hold back from "${primary.modern.actionAdvice.stepBackFrom}".`
    : `Clear ruling: ${primary.modern.oneLiner}`;

  return [
    `[${meta.label}] ${meta.formula}`,
    '',
    `1. School Rule & Verdict: ${meta.focus}`,
    `2. Canonical Text: Primary #${primary.base.id} ${primary.base.pinyin} (${primary.modern.modernTitle}) — Judgment: "${primary.base.judgment.legge}" Image: "${primary.base.image.legge}" ${primary.modern.modernSummary || primary.modern.oneLiner}`,
    movingLinesEn ? `Moving Lines:\n${movingLinesEn}` : '',
    `3. Trajectory & Decision: ${relatingEn}`,
    anchorsEn,
    '',
    'Note: This reading is based on classical I Ching texts and traditional rule systems for reference only, and does not constitute medical, legal, financial, or professional advice.',
  ]
    .filter(Boolean)
    .join('\n');
}
