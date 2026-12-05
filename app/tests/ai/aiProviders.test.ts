import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildSystemPrompt,
  createMockProvider,
  getAIProvider,
  mockProvider,
  remoteProvider,
  sanitizePlainAiText,
  type AIContext,
} from '../../src/ai';
import { getFollowUpScript } from '../../src/engine';
import { localizeFollowUp } from '../../src/i18n';

const BASE_CTX_EN: AIContext = {
  hexagramId: 3,
  relatingId: 8,
  changingLines: [1],
  question: 'Graduating into an AI job freeze — how should I position my next move?',
  locale: 'en',
};

const BASE_CTX_ZH: AIContext = {
  hexagramId: 49,
  relatingId: 17,
  changingLines: [3],
  question: '要不要现在离开当前这份工作？',
  locale: 'zh',
};

describe('AI providers & prompts', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defaults getAIProvider() to mockProvider', () => {
    expect(getAIProvider()).toBe(mockProvider);
    expect(getAIProvider('remote')).toBe(remoteProvider);
  });

  it('streams scripted reply in 2-4 character chunks for EN and ZH', async () => {
    const provider = createMockProvider({ chunkDelayMs: 0 });
    const enTurn = localizeFollowUp(getFollowUpScript(3), 'en').turns[0];
    const chunksEn: string[] = [];
    for await (const chunk of provider.followUp(BASE_CTX_EN, [
      { role: 'user', content: enTurn.userPrompt },
    ])) {
      expect(chunk.length).toBeGreaterThanOrEqual(1);
      expect(chunk.length).toBeLessThanOrEqual(4);
      chunksEn.push(chunk);
    }
    expect(chunksEn.join('')).toBe(enTurn.assistantReply);

    const zhTurn = localizeFollowUp(getFollowUpScript(49), 'zh').turns[1];
    const chunksZh: string[] = [];
    for await (const chunk of provider.followUp(BASE_CTX_ZH, [
      { role: 'user', content: zhTurn.userPrompt },
    ])) {
      chunksZh.push(chunk);
    }
    expect(chunksZh.join('')).toBe(zhTurn.assistantReply);
  });

  it('falls back to a calm generic reply for unscripted questions and supports AbortSignal', async () => {
    const provider = createMockProvider({ chunkDelayMs: 5 });
    const controller = new AbortController();
    const collected: string[] = [];

    await expect(async () => {
      for await (const chunk of provider.followUp(
        BASE_CTX_EN,
        [{ role: 'user', content: 'An unexpected custom follow-up question' }],
        controller.signal,
      )) {
        collected.push(chunk);
        if (collected.length === 2) {
          controller.abort();
        }
      }
    }).rejects.toMatchObject({ name: 'AbortError' });

    expect(collected.length).toBe(2);
  });

  it('builds bilingual system prompts containing hexagram context and safety guardrails', () => {
    const promptEn = buildSystemPrompt(BASE_CTX_EN);
    expect(promptEn).toContain('Zhūn');
    expect(promptEn).toContain('Line 1:');
    expect(promptEn).toContain('Relating Hexagram: #8');
    expect(promptEn).toContain('Never make fatalistic predictions');
    expect(promptEn).toContain('medical, legal, financial, or self-harm');
    expect(promptEn).toContain('Never use any Markdown syntax');
    expect(promptEn).toContain('without hedging');

    const promptZh = buildSystemPrompt(BASE_CTX_ZH);
    expect(promptZh).toContain('第 49 卦 革');
    expect(promptZh).toContain('第 3 爻');
    expect(promptZh).toContain('第 17 卦');
    expect(promptZh).toContain('严禁宿命论断言');
    expect(promptZh).toContain('医疗诊断');
    expect(promptZh).toContain('不要使用任何 Markdown 语法');
    expect(promptZh).toContain('绝不打太极');
    expect(promptZh).toContain('结尾免责声明');

    expect(sanitizePlainAiText('### 重点\n- **第一步**：查看 `乾` 卦\n---')).toBe(
      '重点\n· 第一步：查看 乾 卦\n',
    );
  });

  it('parses SSE deltas from remoteProvider and falls back to mock on HTTP 503', async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('data: {"delta":"Calm "}\n\n'));
        controller.enqueue(encoder.encode('data: {"delta":"step"}\n\n'));
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });

    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(stream, {
          status: 200,
          headers: { 'Content-Type': 'text/event-stream' },
        }),
      )
      .mockResolvedValueOnce(new Response('{"error":"AI not configured"}', { status: 503 }));

    const remoteChunks: string[] = [];
    for await (const chunk of remoteProvider.followUp(BASE_CTX_EN, [
      { role: 'user', content: 'Custom prompt' },
    ])) {
      remoteChunks.push(chunk);
    }
    expect(remoteChunks.join('')).toBe('Calm step');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const turn = localizeFollowUp(getFollowUpScript(3), 'en').turns[0];
    const fallbackChunks: string[] = [];
    for await (const chunk of remoteProvider.followUp(BASE_CTX_EN, [
      { role: 'user', content: turn.userPrompt },
    ])) {
      fallbackChunks.push(chunk);
    }
    expect(fallbackChunks.join('')).toBe(turn.assistantReply);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
