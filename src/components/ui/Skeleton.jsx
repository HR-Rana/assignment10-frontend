export function Skeleton({ className = "", style }) {
  return <div className={`skeleton-shimmer rounded-xl ${className}`} style={style} aria-hidden="true" />;
}

export function Spinner({ className = "h-4 w-4" }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-base-300/70 bg-base-100">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="flex items-center gap-2 border-t border-base-200 pt-3">
          <Skeleton className="h-7 w-7 rounded-full" />
          <Skeleton className="h-3.5 w-28" />
        </div>
      </div>
    </div>
  );
}

export function ListingGridSkeleton({ count = 8, className = "" }) {
  return (
    <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`} aria-label="Loading listings" role="status">
      {Array.from({ length: count }).map((_, index) => (
        <ListingCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div className="table-shell p-4" role="status" aria-label="Loading table">
      <div className="mb-4 flex gap-4">
        {Array.from({ length: cols }).map((_, index) => (
          <Skeleton key={index} className="h-4 flex-1" />
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex items-center gap-4 border-t border-base-200 pt-3">
            {Array.from({ length: cols }).map((_, colIndex) => (
              <Skeleton key={colIndex} className={`h-9 flex-1 ${colIndex === 0 ? "max-w-[220px]" : ""}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton({ className = "h-72" }) {
  return (
    <div className={`flex items-end gap-3 rounded-2xl bg-base-200/40 p-5 ${className}`} role="status" aria-label="Loading chart">
      {[45, 70, 55, 85, 62, 92, 50].map((height, index) => (
        <Skeleton key={index} className="flex-1 rounded-t-lg" style={{ height: `${height}%` }} />
      ))}
    </div>
  );
}

export function StatCardsSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" role="status" aria-label="Loading stats">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="soft-card p-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-10 rounded-xl" />
          </div>
          <Skeleton className="mt-4 h-8 w-32" />
          <Skeleton className="mt-3 h-3.5 w-40" />
        </div>
      ))}
    </div>
  );
}

export function PageLoading({ label = "Loading…" }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-base-content/60" role="status">
      <Spinner className="h-7 w-7 text-brand-700" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
