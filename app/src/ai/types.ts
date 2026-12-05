export type ReadingSchool = 'zhuxi' | 'najia' | 'meihua' | 'modern';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIContext {
  hexagramId: number;
  relatingId?: number;
  changingLines: number[];
  question: string;
  locale: 'en' | 'zh';
  school?: ReadingSchool;
  mode?: 'interpret' | 'followUp';
}

export interface AIProviderOptions {
  onFallback?: () => void;
}

export interface AIProvider {
  followUp(
    ctx: AIContext,
    history: AIMessage[],
    signal?: AbortSignal,
    options?: AIProviderOptions,
  ): AsyncIterable<string>;
}
