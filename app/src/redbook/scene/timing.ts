// The return ends before the original pouring and coin trajectories begin.
export const RETURN_MS = 420;
export const FLIGHT_MS = 1950;
export const HOLD_MS = 580;
export const EXIT_MS = [454, 621, 791] as const;
export const CONTACT_MS = [720, 890, 1050] as const;

// WebViews can dispatch a whole queue of touch events after a long task.
// Compare the two input timestamps, keeping a fallback for old epoch-based hosts.
export function inputTime(stamp: number, now = performance.now()) {
  return stamp > 0 && stamp <= now ? stamp : now;
}

// Count visible motion, not the time spent suspended in the host. The hand,
// coins and result all use this clock, even when the renderer changes.
export class ThrowClock {
  elapsed = 0;
  constructor(private last: number) {}

  step(now: number) {
    const delta = Math.max(0, now - this.last);
    this.last = now;
    this.elapsed += Math.min(50, delta);
    return delta > 150;
  }
}

export function approach(progress: number) {
  const u = Math.min(1, Math.max(0, progress));
  return u * (2 - u);
}

// Use a short window so one late input, texture upload or resize cannot switch renderers.
export class FrameBudget {
  private gaps: number[] = [];

  sample(ms: number, atMinimum: boolean) {
    this.gaps.push(ms);
    if (this.gaps.length > 5) this.gaps.shift();
    const stalled = this.gaps.filter((gap) => gap > 66).length;
    const slow = this.gaps.filter((gap) => gap > 29).length;
    if (stalled >= 2 || (atMinimum && this.gaps.filter((gap) => gap > 42).length >= 4)) {
      this.reset();
      return 'simple';
    }
    if (!atMinimum && slow >= 3) {
      this.reset();
      return 'lower';
    }
    return 'keep';
  }

  reset() {
    this.gaps.length = 0;
  }
}
