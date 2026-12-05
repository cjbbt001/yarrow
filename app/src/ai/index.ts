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
export { buildSystemPrompt } from './prompts';
export { createMockProvider, mockProvider } from './mockProvider';
export { remoteProvider } from './remoteProvider';
export {
  READING_SCHOOLS,
  buildSchoolFallbackReading,
  computeSchoolMeta,
  type SchoolMeta,
} from './schools';

export function getAIProvider(modeOverride?: 'mock' | 'remote'): AIProvider {
  const mode = modeOverride ?? import.meta.env.VITE_AI_MODE ?? 'mock';
  return mode === 'remote' ? remoteProvider : mockProvider;
}
