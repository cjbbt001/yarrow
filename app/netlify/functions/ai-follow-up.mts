export const config = {
  path: '/api/ai/follow-up',
};

const MAX_BODY_BYTES = 8 * 1024;
const MAX_HISTORY_LENGTH = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;

interface RateEntry {
  count: number;
  resetAt: number;
}

// Note: In-memory per-instance rate limit placeholder. Replace with Netlify Blobs or Upstash Redis in production.
const rateLimitStore = new Map<string, RateEntry>();

export function resetRateLimitStore(): void {
  rateLimitStore.clear();
}

function getEnv(key: string): string | undefined {
  const globalObj = globalThis as {
    Netlify?: { env?: { get?: (name: string) => string | undefined } };
    process?: { env?: Record<string, string | undefined> };
  };
  const netlifyVal = globalObj.Netlify?.env?.get?.(key);
  if (netlifyVal !== undefined) return netlifyVal;
  return globalObj.process?.env?.[key];
}

function resolveClientIp(req: Request, context?: { ip?: string }): string {
  if (context?.ip) return context.ip;
  const forwarded = req.headers.get('x-nf-client-connection-ip') ?? req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return 'unknown';
}

function isRateLimited(ip: string, nowMs = Date.now()): boolean {
  const existing = rateLimitStore.get(ip);
  if (!existing || nowMs >= existing.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: nowMs + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }
  existing.count += 1;
  return false;
}

function jsonError(status: number, error: string): Response {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function buildCompletionsUrl(baseUrl: string): string {
  const trimmed = baseUrl.replace(/\/+$/, '');
  return trimmed.endsWith('/v1')
    ? `${trimmed}/chat/completions`
    : `${trimmed}/v1/chat/completions`;
}

interface IncomingHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

function isValidHistory(raw: unknown): raw is IncomingHistoryItem[] {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_HISTORY_LENGTH) {
    return false;
  }
  return raw.every((item) => {
    if (!item || typeof item !== 'object') return false;
    const msg = item as Record<string, unknown>;
    return (
      (msg.role === 'user' || msg.role === 'assistant') &&
      typeof msg.content === 'string' &&
      msg.content.trim().length > 0
    );
  });
}

export default async function handler(
  req: Request,
  context?: { ip?: string },
): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonError(405, 'Method not allowed');
  }

  const clientIp = resolveClientIp(req, context);
  if (isRateLimited(clientIp)) {
    return jsonError(429, 'Rate limit exceeded');
  }

  const apiKey = getEnv('AI_API_KEY')?.trim();
  if (!apiKey) {
    return jsonError(503, 'AI_API_KEY is not configured');
  }

  const rawBody = await req.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return jsonError(413, 'Request body exceeds 8KB limit');
  }

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== 'object') {
      return jsonError(400, 'Invalid JSON body');
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonError(400, 'Invalid JSON body');
  }

  if (!isValidHistory(body.history)) {
    return jsonError(400, 'Invalid history');
  }

  const systemPrompt =
    typeof body.systemPrompt === 'string' && body.systemPrompt.trim().length > 0
      ? body.systemPrompt
      : 'You are Mirror, a calm I Ching reflection companion.';

  const baseUrl = getEnv('AI_BASE_URL')?.trim() || 'https://api.deepseek.com';
  const model = getEnv('AI_MODEL')?.trim() || 'deepseek-chat';
  const parsedMaxTokens = Number(getEnv('AI_MAX_TOKENS') ?? 600);
  const maxTokens =
    Number.isFinite(parsedMaxTokens) && parsedMaxTokens > 0
      ? Math.min(2000, Math.floor(parsedMaxTokens))
      : 600;

  const upstreamRes = await fetch(buildCompletionsUrl(baseUrl), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      stream: true,
      messages: [
        { role: 'system', content: systemPrompt },
        ...body.history.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
    signal: req.signal,
  });

  if (!upstreamRes.ok || !upstreamRes.body) {
    return jsonError(502, `Upstream model request failed (${upstreamRes.status})`);
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const upstreamReader = upstreamRes.body.getReader();

  const sseStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = '';
      try {
        while (true) {
          const { done, value } = await upstreamReader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith('data:')) continue;
            const payload = line.slice(5).trim();
            if (!payload) continue;
            if (payload === '[DONE]') {
              controller.enqueue(encoder.encode('data: [DONE]\n\n'));
              controller.close();
              return;
            }
            try {
              const parsed = JSON.parse(payload) as {
                delta?: unknown;
                choices?: Array<{ delta?: { content?: unknown } }>;
              };
              const content =
                typeof parsed.delta === 'string'
                  ? parsed.delta
                  : parsed.choices?.[0]?.delta?.content;
              if (typeof content === 'string' && content.length > 0) {
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ delta: content })}\n\n`),
                );
              }
            } catch {
              // Ignore non-JSON keepalive or comment lines
            }
          }
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      } catch (err) {
        controller.error(err);
      } finally {
        upstreamReader.releaseLock();
      }
    },
    cancel() {
      void upstreamReader.cancel();
    },
  });

  return new Response(sseStream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
