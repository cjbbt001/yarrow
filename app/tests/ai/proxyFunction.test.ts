import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler, { resetRateLimitStore } from '../../netlify/functions/ai-follow-up.mts';

const VALID_BODY = JSON.stringify({
  systemPrompt: 'You are Mirror.',
  history: [{ role: 'user', content: 'What should I focus on?' }],
});

const nodeEnv = (
  globalThis as unknown as { process: { env: Record<string, string | undefined> } }
).process.env;

describe('Netlify AI follow-up proxy skeleton', () => {
  const origApiKey = nodeEnv.AI_API_KEY;
  const origBaseUrl = nodeEnv.AI_BASE_URL;

  beforeEach(() => {
    resetRateLimitStore();
    delete nodeEnv.AI_API_KEY;
    delete nodeEnv.AI_BASE_URL;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (origApiKey === undefined) delete nodeEnv.AI_API_KEY;
    else nodeEnv.AI_API_KEY = origApiKey;
    if (origBaseUrl === undefined) delete nodeEnv.AI_BASE_URL;
    else nodeEnv.AI_BASE_URL = origBaseUrl;
  });

  it('returns 405 for non-POST requests', async () => {
    const res = await handler(new Request('http://localhost/api/ai/follow-up', { method: 'GET' }));
    expect(res.status).toBe(405);
  });

  it('returns 503 when AI_API_KEY is missing', async () => {
    const res = await handler(
      new Request('http://localhost/api/ai/follow-up', {
        method: 'POST',
        body: VALID_BODY,
      }),
      { ip: '1.2.3.4' },
    );
    expect(res.status).toBe(503);
  });

  it('returns 413 when body exceeds 8KB and 400 for invalid history', async () => {
    nodeEnv.AI_API_KEY = 'test-key';

    const huge = JSON.stringify({
      history: [{ role: 'user', content: 'x'.repeat(9000) }],
    });
    const res413 = await handler(
      new Request('http://localhost/api/ai/follow-up', { method: 'POST', body: huge }),
      { ip: '1.2.3.5' },
    );
    expect(res413.status).toBe(413);

    const res400 = await handler(
      new Request('http://localhost/api/ai/follow-up', {
        method: 'POST',
        body: JSON.stringify({ history: [] }),
      }),
      { ip: '1.2.3.5' },
    );
    expect(res400.status).toBe(400);
  });

  it('enforces 10 requests per minute per IP rate limit', async () => {
    for (let i = 0; i < 10; i += 1) {
      const res = await handler(
        new Request('http://localhost/api/ai/follow-up', { method: 'POST', body: VALID_BODY }),
        { ip: '9.9.9.9' },
      );
      expect(res.status).toBe(503);
    }
    const limited = await handler(
      new Request('http://localhost/api/ai/follow-up', { method: 'POST', body: VALID_BODY }),
      { ip: '9.9.9.9' },
    );
    expect(limited.status).toBe(429);
  });

  it('forwards OpenAI-compatible SSE chunks as data:{delta}', async () => {
    nodeEnv.AI_API_KEY = 'test-key';
    const encoder = new TextEncoder();
    const upstreamStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode('data: {"choices":[{"delta":{"content":"Quiet "}}]}\n\n'),
        );
        controller.enqueue(
          encoder.encode('data: {"choices":[{"delta":{"content":"clarity."}}]}\n\n'),
        );
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(upstreamStream, {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      }),
    );

    const res = await handler(
      new Request('http://localhost/api/ai/follow-up', { method: 'POST', body: VALID_BODY }),
      { ip: '2.2.2.2' },
    );
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain('data: {"delta":"Quiet "}');
    expect(text).toContain('data: {"delta":"clarity."}');
    expect(text).toContain('data: [DONE]');
  });
});
