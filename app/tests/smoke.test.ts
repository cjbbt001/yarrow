import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, useAppStore } from '../src/store/useAppStore';

describe('App store scaffold', () => {
  it('initializes with default settings and empty journal', () => {
    const state = useAppStore.getState();
    expect(state.settings).toEqual(DEFAULT_SETTINGS);
    expect(state.journal).toEqual([]);
    expect(state.birthProfile).toBeNull();
  });

  it('updates and resets settings cleanly', () => {
    useAppStore.getState().updateSettings({ castMethod: 'yarrow', simulateSubscribed: true });
    expect(useAppStore.getState().settings.castMethod).toBe('yarrow');
    expect(useAppStore.getState().settings.simulateSubscribed).toBe(true);

    useAppStore.getState().resetAll();
    expect(useAppStore.getState().settings).toEqual(DEFAULT_SETTINGS);
  });
});
