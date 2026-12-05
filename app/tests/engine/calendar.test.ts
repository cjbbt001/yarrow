import { SolarDay } from 'tyme4ts';
import { describe, expect, it } from 'vitest';
import { computeBazi, computeZiWei, getDailyGanzhi } from '../../src/engine/calendar';

describe('Calendar & natal calculation engine (T8 + T10)', () => {
  it('computes 2026-12-04 daily Ganzhi as 壬子', () => {
    const gz = getDailyGanzhi(new Date(2026, 11, 4));
    expect(gz.ganzhiZh).toBe('壬子');
    expect(gz.stemZh).toBe('壬');
    expect(gz.branchZh).toBe('子');
    expect(gz.elementalPair).toBe('Yang Water over Water');
  });

  it('matches tyme4ts sixty-cycle day calculation across sample dates (1900–2100)', () => {
    const samples: Array<[number, number, number]> = [
      [1900, 1, 1],
      [1996, 8, 15],
      [2000, 2, 29],
      [2024, 2, 29],
      [2026, 12, 4],
      [2050, 6, 15],
      [2100, 12, 31],
    ];
    for (const [y, m, d] of samples) {
      const solar = SolarDay.fromYmd(y, m, d).getSixtyCycleDay().getSixtyCycle();
      const expected = `${solar.getHeavenStem().getName()}${solar.getEarthBranch().getName()}`;
      const got = getDailyGanzhi(new Date(y, m - 1, d)).ganzhiZh;
      expect(got).toBe(expected);
    }
  });

  it('computes known birthday 1996-08-15 10:30 Four Pillars accurately', () => {
    const bazi = computeBazi({
      date: '1996-08-15',
      time: '10:30',
      gender: 'female',
    });
    expect(bazi.pillars.map((p) => p.zh)).toEqual(['丙子', '丙申', '甲申', '己巳']);
    expect(bazi.dayMasterZh).toBe('甲');
    expect(bazi.dayMasterLabel).toContain('Yang Wood');
  });

  it('degrades gracefully to 3 pillars and returns null ZiWei when birth time is omitted', () => {
    const profile = { date: '1996-08-15' };
    const bazi = computeBazi(profile);
    const ziwei = computeZiWei(profile);
    expect(bazi.pillars).toHaveLength(3);
    expect(ziwei).toBeNull();
  });

  it('computes Zi Wei Soul Palace when birth time is provided', () => {
    const ziwei = computeZiWei({
      date: '1996-08-15',
      time: '10:30',
      gender: 'female',
    });
    expect(ziwei).not.toBeNull();
    expect(ziwei!.soulStarsDisplay.length).toBeGreaterThan(0);
  });
});
