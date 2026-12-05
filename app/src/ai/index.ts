import { hasByokKey } from './byokStorage';
import { mockProvider } from './mockProvider';
import { remoteProvider } from './remoteProvider';
import type { AIProvider } from './types';

export type {
  AIContext,
  AIMessage,
  AIProvider,
  AIProviderOptions,
  ReadingSchool,
} from './types';
export {
  BYOK_PRESETS,
  BYOK_STORAGE_KEY,
  DEFAULT_BYOK_CONFIG,
  buildCompletionsUrl,
  clearByokConfig,
  hasByokKey,
  loadByokConfig,
  saveByokConfig,
  type ByokConfig,
  type ByokPreset,
} from './byokStorage';
export { buildSystemPrompt, sanitizePlainAiText } from './prompts';
export { createMockProvider, mockProvider } from './mockProvider';
export { remoteProvider } from './remoteProvider';
export {
  READING_SCHOOLS,
  buildSchoolFallbackReading,
  computeSchoolMeta,
  type SchoolMeta,
} from './schools';

export function getAIProvider(modeOverride?: 'mock' | 'remote'): AIProvider {
  if (modeOverride) {
    return modeOverride === 'remote' ? remoteProvider : mockProvider;
  }
  if (hasByokKey()) {
    return remoteProvider;
  }
  const mode = import.meta.env.VITE_AI_MODE ?? 'mock';
  return mode === 'remote' ? remoteProvider : mockProvider;
}
