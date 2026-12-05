import { afterEach, describe, expect, it, vi } from 'vitest';
import { track } from '../../src/analytics';

describe('analytics track hook [P5-4]', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('acts as a safe no-op when window or plausible is absent', () => {
    expect(() => track('cast_start', { method: 'coins' })).not.toThrow();
  });

  it('forwards event and props to window.plausible when defined', () => {
    const plausible = vi.fn();
    (globalThis as { window?: { plausible?: typeof plausible } }).window = { plausible };

    track('journal_save', { echoDays: 7 });
    expect(plausible).toHaveBeenCalledWith('journal_save', { props: { echoDays: 7 } });

    track('echo_complete');
    expect(plausible).toHaveBeenCalledWith('echo_complete', undefined);
  });
});
