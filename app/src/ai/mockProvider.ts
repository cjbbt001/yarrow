import { getFollowUpScript } from '../engine';
import { GENERIC_CUSTOM_REPLY_ZH, localizeFollowUp } from '../i18n';
import { buildSchoolFallbackReading } from './schools';
import type { AIContext, AIMessage, AIProvider, AIProviderOptions } from './types';

const GENERIC_CUSTOM_REPLY_EN =
  'Hold the next 72 hours lightly. Separate what is genuinely within your hands today—your attention, preparation, and honesty—from external timing you cannot rush.';

function makeAbortError(): Error {
  if (typeof DOMException !== 'undefined') {
    return new DOMException('Aborted', 'AbortError');
  }
  const err = new Error('Aborted');
  err.name = 'AbortError';
  return err;
}

function waitWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(makeAbortError());
  }
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(makeAbortError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function resolveReply(ctx: AIContext, history: AIMessage[]): string {
  if (ctx.mode === 'interpret') {
    return buildSchoolFallbackReading(ctx);
  }

  const latestUser = [...history]
    .reverse()
    .find((m) => m.role === 'user')
    ?.content.trim()
    .toLowerCase();

  if (!latestUser) {
    return ctx.locale === 'zh' ? GENERIC_CUSTOM_REPLY_ZH : GENERIC_CUSTOM_REPLY_EN;
  }

  const hexScript = localizeFollowUp(getFollowUpScript(ctx.hexagramId), ctx.locale);
  const genericScript = localizeFollowUp(getFollowUpScript(0), ctx.locale);
  const candidates = [...hexScript.turns, ...genericScript.turns];

  const matched = candidates.find(
    (turn) => turn.userPrompt.trim().toLowerCase() === latestUser,
  );
  if (matched) {
    return matched.assistantReply;
  }

  return ctx.locale === 'zh' ? GENERIC_CUSTOM_REPLY_ZH : GENERIC_CUSTOM_REPLY_EN;
}

export function createMockProvider(options?: { chunkDelayMs?: number }): AIProvider {
  const chunkDelayMs = options?.chunkDelayMs ?? 25;

  return {
    async *followUp(
      ctx: AIContext,
      history: AIMessage[],
      signal?: AbortSignal,
      _options?: AIProviderOptions,
    ): AsyncIterable<string> {
      if (signal?.aborted) {
        throw makeAbortError();
      }

      const fullReply = resolveReply(ctx, history);
      let cursor = 0;
      let chunkIndex = 0;

      while (cursor < fullReply.length) {
        if (signal?.aborted) {
          throw makeAbortError();
        }
        const size = 2 + (chunkIndex % 3); // 2, 3, 4 chars per chunk
        const chunk = fullReply.slice(cursor, cursor + size);
        cursor += size;
        chunkIndex += 1;

        yield chunk;

        if (cursor < fullReply.length) {
          await waitWithAbort(chunkDelayMs, signal);
        }
      }
    },
  };
}

export const mockProvider: AIProvider = createMockProvider();
