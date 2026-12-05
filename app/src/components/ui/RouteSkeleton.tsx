export function RouteSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex min-h-[calc(100dvh-11rem)] flex-col justify-between gap-6 bg-paper py-2"
    >
      <div className="space-y-4">
        <div className="h-3 w-24 rounded-card bg-paper-2" />
        <div className="h-9 w-56 rounded-card bg-paper-2" />
        <div className="h-4 w-40 rounded-card bg-paper-2" />
      </div>
      <div className="h-56 w-full rounded-card border border-line bg-paper-2" />
      <div className="h-12 w-full rounded-card bg-paper-2" />
    </div>
  );
}
