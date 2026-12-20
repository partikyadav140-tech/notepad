export default function AppLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <div className="h-3.5 w-32 rounded-lg bg-[var(--surface-hover)]" />
        <div className="h-7 w-52 rounded-lg bg-[var(--surface-hover)]" />
      </div>
      <div className="h-11 w-full rounded-xl bg-[var(--surface)] border border-[var(--border)]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 space-y-3"
          >
            <div className="h-4 w-2/3 rounded bg-[var(--surface-hover)]" />
            <div className="h-3 w-full rounded bg-[var(--surface-subtle)]" />
            <div className="h-3 w-4/5 rounded bg-[var(--surface-subtle)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
