export function reportError(
  error: unknown,
  info?: { componentStack?: string },
): void {
  // Placeholder error reporter — wire Sentry or another tracker later.
  console.error('[Yarrow Error]', error, info?.componentStack ?? '');
}
