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
}

export interface AIProvider {
  followUp(
    ctx: AIContext,
    history: AIMessage[],
    signal?: AbortSignal,
  ): AsyncIterable<string>;
}
