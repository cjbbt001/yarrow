export type Feature = 'shifting' | 'followUp' | 'patterns' | 'blueprint';

export function useEntitlement(_feature: Feature): { unlocked: boolean } {
  return { unlocked: true };
}
