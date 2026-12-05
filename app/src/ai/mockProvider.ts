import { getFollowUpScript, getHexagramById } from '../engine';
import { GENERIC_CUSTOM_REPLY_ZH, localizeFollowUp, localizeHexagram } from '../i18n';
import { buildSchoolFallbackReading, computeSchoolMeta } from './schools';
import type { AIContext, AIMessage, AIProvider, AIProviderOptions } from './types';

const GENERIC_CUSTOM_REPLY_EN =
  'By classical precedent, anchor your decision directly in the Primary Judgment and the moving line priority: act where the text states favorable progress, and halt where it warns of regret or peril.\n\nNote: This reading is based on classical I Ching texts and traditional rule systems for reference only, and does not constitute medical, legal, financial, or professional advice.';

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

  const rawPrimary = getHexagramById(ctx.hexagramId);
  if (rawPrimary) {
    const primary = localizeHexagram(rawPrimary, ctx.locale);
    const meta = computeSchoolMeta({
      hexagramId: ctx.hexagramId,
      relatingId: ctx.relatingId,
      changingLines: ctx.changingLines,
      school: ctx.school ?? 'zhuxi',
      locale: ctx.locale,
    });
    const firstMovePos = ctx.changingLines[0];
    const lineRef = firstMovePos
      ? primary.base.lines.find((l) => l.position === firstMovePos)
      : undefined;
    const modLine = firstMovePos
      ? primary.modern.lines?.find((l) => l.position === firstMovePos)
      : undefined;

    if (ctx.locale === 'zh') {
      const ruleLine = `依${meta.label}（${meta.formula}）：本卦「${primary.base.chineseName}」卦辞曰「${primary.base.judgment.zh}」，${meta.focus}`;
      const detailLine = lineRef
        ? `第 ${firstMovePos} 爻原文「${lineRef.zh}」直指关键：${modLine?.modern ?? primary.modern.oneLiner}`
        : `全局判义：${primary.modern.oneLiner}`;
      return `${ruleLine}\n${detailLine}\n\n注：以上推演依传统易学典籍与符号规则析理，仅供参考，不构成医疗、法律、财务或心理专业建议。`;
    }

    const ruleEn = `Under ${meta.label} (${meta.formula}): Primary #${primary.base.id} ${primary.base.pinyin} states "${primary.base.judgment.legge}". ${meta.focus}`;
    const detailEn = lineRef
      ? `Moving Line ${firstMovePos} ("${lineRef.legge}") settles the focus: ${modLine?.modern ?? primary.modern.oneLiner}`
      : `Core ruling: ${primary.modern.oneLiner}`;
    return `${ruleEn}\n${detailEn}\n\nNote: This reading is based on classical I Ching texts and traditional rule systems for reference only, and does not constitute medical, legal, financial, or professional advice.`;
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
