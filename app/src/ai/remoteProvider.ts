import { buildCompletionsUrl, loadByokConfig } from './byokStorage';
import { mockProvider } from './mockProvider';
import { buildSystemPrompt } from './prompts';
import type { AIContext, AIMessage, AIProvider, AIProviderOptions } from './types';

function extractDelta(rawPayload: string): string | null {
  try {
    const parsed = JSON.parse(rawPayload) as {
      delta?: unknown;
      choices?: Array<{ delta?: { content?: unknown } }>;
    };
    if (typeof parsed.delta === 'string') {
      return parsed.delta;
    }
    const openAiDelta = parsed.choices?.[0]?.delta?.content;
    if (typeof openAiDelta === 'string') {
      return openAiDelta;
    }
  } catch {
    // Ignore malformed SSE JSON chunks
  }
  return null;
}

export const remoteProvider: AIProvider = {
  async *followUp(
    ctx: AIContext,
    history: AIMessage[],
    signal?: AbortSignal,
    options?: AIProviderOptions,
  ): AsyncIterable<string> {
    const byok = loadByokConfig();
    const userApiKey = byok.apiKey.trim();
    const systemPrompt = buildSystemPrompt(ctx);

    const response = userApiKey
      ? await fetch(buildCompletionsUrl(byok.baseUrl), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userApiKey}`,
          },
          body: JSON.stringify({
            model: byok.model || 'deepseek-chat',
            max_tokens: 900,
            stream: true,
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.map((m) => ({ role: m.role, content: m.content })),
            ],
          }),
          signal,
        })
      : await fetch('/api/ai/follow-up', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            context: ctx,
            systemPrompt,
            history,
          }),
          signal,
        });

    if (!userApiKey && response.status === 503) {
      options?.onFallback?.();
      yield* mockProvider.followUp(ctx, history, signal, options);
      return;
    }

    if (!response.ok || !response.body) {
      throw new Error(`AI follow-up request failed with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          if (payload === '[DONE]') return;

          const delta = extractDelta(payload);
          if (delta) {
            yield delta;
          }
        }
      }

      const tail = buffer.trim();
      if (tail.startsWith('data:')) {
        const payload = tail.slice(5).trim();
        if (payload && payload !== '[DONE]') {
          const delta = extractDelta(payload);
          if (delta) {
            yield delta;
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  },
};
