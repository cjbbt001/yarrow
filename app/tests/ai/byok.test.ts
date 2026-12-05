import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BYOK_STORAGE_KEY,
  buildCompletionsUrl,
  clearByokConfig,
  getAIProvider,
  hasByokKey,
  loadByokConfig,
  mockProvider,
  remoteProvider,
  saveByokConfig,
} from '../../src/ai';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe('User BYOK API configuration & provider routing', () => {
  beforeEach(() => {
    (globalThis as { window?: { localStorage: Storage } }).window = {
      localStorage: createMemoryStorage(),
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete (globalThis as { window?: unknown }).window;
  });

  it('normalizes OpenAI-compatible base URLs accurately', () => {
    expect(buildCompletionsUrl('https://api.deepseek.com')).toBe(
      'https://api.deepseek.com/v1/chat/completions',
    );
    expect(buildCompletionsUrl('https://openrouter.ai/api/v1/')).toBe(
      'https://openrouter.ai/api/v1/chat/completions',
    );
    expect(buildCompletionsUrl('https://generativelanguage.googleapis.com/v1beta/openai')).toBe(
      'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    );
    expect(buildCompletionsUrl('https://custom.example.com/v1/chat/completions')).toBe(
      'https://custom.example.com/v1/chat/completions',
    );
  });

  it('saves, loads, and clears BYOK config cleanly in localStorage', () => {
    expect(hasByokKey()).toBe(false);
    expect(getAIProvider()).toBe(mockProvider);

    saveByokConfig({
      apiKey: '  sk-user-123  ',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'deepseek/deepseek-chat',
    });

    expect(hasByokKey()).toBe(true);
    expect(loadByokConfig()).toEqual({
      apiKey: 'sk-user-123',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'deepseek/deepseek-chat',
    });
    expect(window.localStorage.getItem(BYOK_STORAGE_KEY)).toContain('sk-user-123');
    expect(getAIProvider()).toBe(remoteProvider);

    clearByokConfig();
    expect(hasByokKey()).toBe(false);
    expect(getAIProvider()).toBe(mockProvider);
  });

  it('calls user-configured Base URL with Bearer token and streams OpenAI SSE deltas', async () => {
    saveByokConfig({
      apiKey: 'sk-byok-secret',
      baseUrl: 'https://api.openai.com',
      model: 'gpt-4o-mini',
    });

    const encoder = new TextEncoder();
    const sse = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode('data: {"choices":[{"delta":{"content":"Direct "}}]}\n\n'),
        );
        controller.enqueue(
          encoder.encode('data: {"choices":[{"delta":{"content":"BYOK."}}]}\n\n'),
        );
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(sse, {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      }),
    );

    const chunks: string[] = [];
    for await (const delta of getAIProvider().followUp(
      {
        hexagramId: 49,
        relatingId: 17,
        changingLines: [3],
        question: 'Next step?',
        locale: 'en',
        school: 'zhuxi',
        mode: 'interpret',
      },
      [{ role: 'user', content: 'Interpret' }],
    )) {
      chunks.push(delta);
    }

    expect(chunks.join('')).toBe('Direct BYOK.');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = fetchMock.mock.calls[0];
    expect(calledUrl).toBe('https://api.openai.com/v1/chat/completions');
    expect((calledInit?.headers as Record<string, string>).Authorization).toBe(
      'Bearer sk-byok-secret',
    );
    expect(JSON.parse(String(calledInit?.body)).model).toBe('gpt-4o-mini');
  });
});
