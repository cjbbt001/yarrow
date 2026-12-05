import { mockProvider } from './mockProvider';
import { remoteProvider } from './remoteProvider';
import type { AIProvider } from './types';

export type { AIContext, AIMessage, AIProvider } from './types';
export { buildSystemPrompt } from './prompts';
export { createMockProvider, mockProvider } from './mockProvider';
export { remoteProvider } from './remoteProvider';

export function getAIProvider(modeOverride?: 'mock' | 'remote'): AIProvider {
  const mode = modeOverride ?? import.meta.env.VITE_AI_MODE ?? 'mock';
  return mode === 'remote' ? remoteProvider : mockProvider;
}
