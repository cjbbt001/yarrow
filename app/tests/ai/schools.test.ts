import { describe, expect, it } from 'vitest';
import {
  buildSchoolFallbackReading,
  buildSystemPrompt,
  computeSchoolMeta,
} from '../../src/ai';

describe('Classical & modern divination schools', () => {
  it('computes Zhu Xi 0–6 moving-line rules accurately', () => {
    expect(
      computeSchoolMeta({
        hexagramId: 1,
        changingLines: [],
        school: 'zhuxi',
        locale: 'zh',
      }).formula,
    ).toContain('专看本卦卦辞');

    expect(
      computeSchoolMeta({
        hexagramId: 49,
        relatingId: 17,
        changingLines: [3],
        school: 'zhuxi',
        locale: 'zh',
      }).formula,
    ).toContain('三爻');

    expect(
      computeSchoolMeta({
        hexagramId: 3,
        relatingId: 24,
        changingLines: [2, 5],
        school: 'zhuxi',
        locale: 'zh',
      }).formula,
    ).toContain('五爻');

    expect(
      computeSchoolMeta({
        hexagramId: 3,
        relatingId: 63,
        changingLines: [1, 3, 5],
        school: 'zhuxi',
        locale: 'zh',
      }).formula,
    ).toContain('本卦为贞，之卦为悔');

    expect(
      computeSchoolMeta({
        hexagramId: 1,
        relatingId: 44,
        changingLines: [2, 3, 4, 5],
        school: 'zhuxi',
        locale: 'zh',
      }).formula,
    ).toContain('初爻');

    expect(
      computeSchoolMeta({
        hexagramId: 1,
        relatingId: 2,
        changingLines: [1, 2, 3, 4, 5, 6],
        school: 'zhuxi',
        locale: 'zh',
      }).formula,
    ).toContain('用九');
  });

  it('computes Meihua Ti-Yong Five-Element relations using trigram binaries', () => {
    // Hexagram 49 (Ge): binary 101110 -> lower Li (Fire), upper Dui (Metal); Line 3 moves -> upper Dui is Ti (Metal), lower Li is Yong (Fire) -> Fire overcomes Metal = 用克体
    const meta49 = computeSchoolMeta({
      hexagramId: 49,
      relatingId: 17,
      changingLines: [3],
      school: 'meihua',
      locale: 'zh',
    });
    expect(meta49.formula).toContain('体卦：兑·金');
    expect(meta49.formula).toContain('用卦：离·火');
    expect(meta49.formula).toContain('用克体');
  });

  it('computes Jing Fang Na Jia daily Ganzhi and trigram structure', () => {
    const meta = computeSchoolMeta({
      hexagramId: 11,
      relatingId: 19,
      changingLines: [6],
      school: 'najia',
      locale: 'zh',
      date: new Date(2026, 11, 4),
    });
    expect(meta.formula).toContain('日辰 壬子');
    expect(meta.formula).toContain('上坤·土');
    expect(meta.formula).toContain('下乾·金');
  });

  it('injects selected school into buildSystemPrompt and produces structured fallback reading', () => {
    const ctx = {
      hexagramId: 49,
      relatingId: 17,
      changingLines: [3],
      question: 'Should I transition roles this quarter?',
      locale: 'en' as const,
      school: 'meihua' as const,
      mode: 'interpret' as const,
    };
    const prompt = buildSystemPrompt(ctx);
    expect(prompt).toContain('Meihua Ti–Yong Five-Element Frame');
    expect(prompt).toContain('180–240 words');

    const fallback = buildSchoolFallbackReading(ctx);
    expect(fallback).toContain('Meihua Ti–Yong');
    expect(fallback).toContain('Line 3');
  });
});
