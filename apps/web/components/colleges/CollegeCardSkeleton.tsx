export function CollegeCardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <>
      <p className="sr-only" role="status">
        Loading colleges...
      </p>
      <div
        className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
        aria-busy="true"
        aria-hidden="true"
      >
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start gap-3.5">
              <div className="h-14 w-14 shrink-0 animate-pulse rounded-xl bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
                <div className="h-3.5 w-1/2 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <div className="h-5 w-16 animate-pulse rounded bg-slate-100" />
              <div className="h-5 w-24 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
              <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
              <div className="flex gap-1.5">
                <div className="h-6 w-20 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-6 w-24 animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
            <div className="mt-4 h-14 animate-pulse rounded-xl bg-slate-100" />
            <div className="mt-4 h-10 animate-pulse rounded-xl bg-slate-200" />
          </div>
        ))}
      </div>
    </>
  );
}
