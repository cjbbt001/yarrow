export interface ByokConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface ByokPreset {
  id: 'deepseek' | 'openai' | 'openrouter' | 'siliconflow';
  label: string;
  baseUrl: string;
  model: string;
}

export const BYOK_STORAGE_KEY = 'yarrow-ai-byok';

export const DEFAULT_BYOK_CONFIG: ByokConfig = {
  apiKey: '',
  baseUrl: 'https://api.deepseek.com',
  model: 'deepseek-chat',
};

export const BYOK_PRESETS: ByokPreset[] = [
  {
    id: 'deepseek',
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com',
    model: 'gpt-4o-mini',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'deepseek/deepseek-chat',
  },
  {
    id: 'siliconflow',
    label: 'SiliconFlow',
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'deepseek-ai/DeepSeek-V3',
  },
];

export function buildCompletionsUrl(baseUrl: string): string {
  const cleaned = (baseUrl || DEFAULT_BYOK_CONFIG.baseUrl).trim().replace(/\/+$/, '');
  if (!cleaned) {
    return `${DEFAULT_BYOK_CONFIG.baseUrl}/v1/chat/completions`;
  }
  if (cleaned.endsWith('/chat/completions')) {
    return cleaned;
  }
  if (cleaned.endsWith('/v1') || cleaned.endsWith('/openai')) {
    return `${cleaned}/chat/completions`;
  }
  return `${cleaned}/v1/chat/completions`;
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage access errors (e.g. private browsing restrictions)
  }
  return null;
}

export function loadByokConfig(): ByokConfig {
  const storage = getStorage();
  if (!storage) return { ...DEFAULT_BYOK_CONFIG };
  try {
    const raw = storage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BYOK_CONFIG };
    const parsed = JSON.parse(raw) as Partial<ByokConfig>;
    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      baseUrl:
        typeof parsed.baseUrl === 'string' && parsed.baseUrl.trim()
          ? parsed.baseUrl.trim()
          : DEFAULT_BYOK_CONFIG.baseUrl,
      model:
        typeof parsed.model === 'string' && parsed.model.trim()
          ? parsed.model.trim()
          : DEFAULT_BYOK_CONFIG.model,
    };
  } catch {
    return { ...DEFAULT_BYOK_CONFIG };
  }
}

export function saveByokConfig(partial: Partial<ByokConfig>): ByokConfig {
  const current = loadByokConfig();
  const next: ByokConfig = {
    apiKey: partial.apiKey !== undefined ? partial.apiKey.trim() : current.apiKey,
    baseUrl:
      partial.baseUrl !== undefined && partial.baseUrl.trim()
        ? partial.baseUrl.trim()
        : partial.baseUrl === ''
        ? DEFAULT_BYOK_CONFIG.baseUrl
        : current.baseUrl,
    model:
      partial.model !== undefined && partial.model.trim()
        ? partial.model.trim()
        : partial.model === ''
        ? DEFAULT_BYOK_CONFIG.model
        : current.model,
  };

  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(BYOK_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

export function clearByokConfig(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(BYOK_STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}

export function hasByokKey(): boolean {
  return loadByokConfig().apiKey.trim().length > 0;
}
