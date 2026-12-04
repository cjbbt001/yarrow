import type { BaziBlueprint, DailyGanzhi, FullHexagram, ZiWeiBlueprint } from '../engine';
import { useLocale } from '../store/useAppStore';
import type {
  DivinationRecord,
  EnergyTag,
  FollowUpScript,
  Scenario,
  YaoValue,
} from '../types';
import {
  ELEMENT_ZH,
  ENERGY_TAG_ZH,
  FOLLOWUPS_ZH,
  GENERIC_CUSTOM_REPLY_ZH,
  HEXAGRAMS_ZH,
  SCENARIOS_ZH,
  SEED_JOURNAL_ZH,
  STEMS_ZH,
  TRIGRAM_IMAGE_ZH,
  YAO_LABEL_ZH,
} from './contentZh';
import { UI_COPY, type UiCopy } from './ui';

export { GENERIC_CUSTOM_REPLY_ZH, UI_COPY };

export function useT(): { t: UiCopy; locale: 'en' | 'zh'; isZh: boolean } {
  const { locale, isZh } = useLocale();
  return {
    t: UI_COPY[locale],
    locale,
    isZh,
  };
}

export function localizeEnergyTag(tag: EnergyTag, locale: 'en' | 'zh'): string {
  return locale === 'zh' ? ENERGY_TAG_ZH[tag] : tag;
}

export function localizeYaoLabel(value: YaoValue, enLabel: string, locale: 'en' | 'zh'): string {
  return locale === 'zh' ? YAO_LABEL_ZH[value] : enLabel;
}

export function localizeScenario(scenario: Scenario, locale: 'en' | 'zh'): Scenario {
  if (locale !== 'zh') return scenario;
  const zh = SCENARIOS_ZH[scenario.id];
  if (!zh) return scenario;
  return {
    ...scenario,
    label: zh.label,
    question: zh.question,
  };
}

export function localizeHexagram(hex: FullHexagram, locale: 'en' | 'zh'): FullHexagram {
  if (locale !== 'zh') return hex;
  const zh = HEXAGRAMS_ZH[hex.base.id];
  if (!zh) return hex;

  return {
    ...hex,
    lowerTrigram: {
      ...hex.lowerTrigram,
      image: TRIGRAM_IMAGE_ZH[hex.lowerTrigram.binary] ?? hex.lowerTrigram.image,
      englishName: TRIGRAM_IMAGE_ZH[hex.lowerTrigram.binary] ?? hex.lowerTrigram.englishName,
    },
    upperTrigram: {
      ...hex.upperTrigram,
      image: TRIGRAM_IMAGE_ZH[hex.upperTrigram.binary] ?? hex.upperTrigram.image,
      englishName: TRIGRAM_IMAGE_ZH[hex.upperTrigram.binary] ?? hex.upperTrigram.englishName,
    },
    modern: {
      ...hex.modern,
      modernTitle: zh.modernTitle,
      oneLiner: zh.oneLiner,
      reassurance: zh.reassurance ?? hex.modern.reassurance,
      modernSummary: zh.modernSummary ?? hex.modern.modernSummary,
      actionAdvice: zh.actionAdvice ?? hex.modern.actionAdvice,
      lines:
        zh.lines && hex.modern.lines
          ? hex.modern.lines.map((l) => ({
              position: l.position,
              modern: zh.lines?.[l.position] ?? l.modern,
            }))
          : hex.modern.lines,
    },
  };
}

export function localizeFollowUp(script: FollowUpScript, locale: 'en' | 'zh'): FollowUpScript {
  if (locale !== 'zh') return script;
  const key = String(script.hexagramId);
  const zh = FOLLOWUPS_ZH[key] ?? FOLLOWUPS_ZH.generic;
  return {
    hexagramId: script.hexagramId,
    turns: zh.turns,
  };
}

export function localizeDaily(daily: DailyGanzhi, locale: 'en' | 'zh'): DailyGanzhi {
  if (locale !== 'zh') return daily;
  const stemZh = STEMS_ZH[daily.stemZh];
  const dateLabel = new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date());

  return {
    ...daily,
    dateLabel,
    elementalPair: stemZh
      ? `${stemZh.elementPairSuffix} · ${daily.elementalPair}`
      : daily.elementalPair,
    climate: stemZh?.climate ?? daily.climate,
    leanInto: stemZh?.leanInto ?? daily.leanInto,
    holdBack: stemZh?.holdBack ?? daily.holdBack,
  };
}

export function localizeBazi(bazi: BaziBlueprint, locale: 'en' | 'zh'): BaziBlueprint {
  if (locale !== 'zh') return bazi;
  const stemZh = STEMS_ZH[bazi.dayMasterZh];
  return {
    ...bazi,
    dayMasterLabel: stemZh?.dayMasterLabel ?? bazi.dayMasterLabel,
    archetypeSummary: stemZh?.dayMasterArchetype ?? bazi.archetypeSummary,
  };
}

export function localizeElementName(
  el: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water',
  locale: 'en' | 'zh',
): string {
  return locale === 'zh' ? ELEMENT_ZH[el] : el;
}

export function localizeZiWei(ziwei: ZiWeiBlueprint, locale: 'en' | 'zh'): ZiWeiBlueprint {
  if (locale !== 'zh') return ziwei;
  const stars = ziwei.soulStarsDisplay;
  return {
    ...ziwei,
    archetypeNote: `你的命宫主星为「${stars}」（${ziwei.fiveElementsClass}），倾向于自己建立清晰秩序与叙事节奏，而非被动套用外部时间表。`,
  };
}

export function localizeJournalRecord(
  record: DivinationRecord,
  locale: 'en' | 'zh',
): DivinationRecord {
  if (locale !== 'zh') return record;
  const seedZh = SEED_JOURNAL_ZH[record.id];
  if (!seedZh) return record;
  return {
    ...record,
    question: seedZh.question,
    echo: record.echo
      ? {
          ...record.echo,
          decision: record.echo.decision ?? seedZh.decision,
          outcome: record.echo.outcome ?? seedZh.outcome,
        }
      : undefined,
  };
}
