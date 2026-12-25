export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-64 rounded-lg bg-surface-muted" />
        <div className="h-4 w-96 max-w-full rounded bg-surface-muted" />
        <div className="grid gap-6 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="overflow-hidden rounded-2xl border border-border bg-surface">
              <div className="aspect-[4/3] w-full bg-surface-muted" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-4/5 rounded bg-surface-muted" />
                <div className="h-4 w-2/3 rounded bg-surface-muted" />
                <div className="h-2 w-full rounded-full bg-surface-muted" />
                <div className="flex items-center justify-between pt-3">
                  <div className="h-6 w-20 rounded bg-surface-muted" />
                  <div className="h-9 w-28 rounded-lg bg-surface-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
