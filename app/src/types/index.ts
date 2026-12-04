export type YaoValue = 6 | 7 | 8 | 9;
export type CastMethod = 'coins' | 'yarrow' | 'manual';
export type CoinFace = 'inscribed' | 'reverse';

export interface LineCast {
  value: YaoValue;
  coins?: [CoinFace, CoinFace, CoinFace];
}

export interface Trigram {
  binary: string;
  chineseName: string;
  pinyin: string;
  englishName: string;
  image: string;
}

export interface HexagramBase {
  id: number;
  binary: string;
  chineseName: string;
  pinyin: string;
  leggeTitle: string;
  lowerTrigram: string;
  upperTrigram: string;
  judgment: { zh: string; legge: string };
  image: { zh: string; legge: string };
  lines: Array<{ position: 1 | 2 | 3 | 4 | 5 | 6; zh: string; legge: string }>;
}

export type EnergyTag = 'Expand' | 'Hold' | 'Pivot' | 'Rest';

export interface HexagramModern {
  id: number;
  modernTitle: string;
  oneLiner: string;
  energyTag: EnergyTag;
  curated: boolean;
  reassurance?: string;
  modernSummary?: string;
  actionAdvice?: {
    leanInto: string;
    stepBackFrom: string;
    reflectionPrompt: string;
  };
  lines?: Array<{ position: 1 | 2 | 3 | 4 | 5 | 6; modern: string }>;
}

export interface Scenario {
  id: string;
  category: 'study_ai' | 'career' | 'relationship' | 'inner_calm';
  label: string;
  question: string;
  demoCast?: YaoValue[];
}

export interface FollowUpScript {
  hexagramId: number | 'generic';
  turns: Array<{ userPrompt: string; assistantReply: string }>;
}

export interface DivinationRecord {
  id: string;
  createdAt: string;
  method: CastMethod;
  category?: Scenario['category'];
  question: string;
  lines: LineCast[];
  primaryHexagramId: number;
  changingLines: number[];
  relatingHexagramId?: number;
  echo?: {
    remindAt: string;
    status: 'pending' | 'due' | 'done';
    decision?: string;
    outcome?: string;
  };
  isDemoSeed?: boolean;
}

export type Locale = 'en' | 'zh';

export interface Settings {
  locale: Locale;
  castMethod: CastMethod;
  demoMode: boolean;
  simulateSubscribed: boolean;
  reducedMotion: 'system' | 'on' | 'off';
  onboarded: boolean;
  focusTopic?: Scenario['category'];
}

export interface BirthProfile {
  date: string;
  time?: string;
  gender?: 'male' | 'female';
}
