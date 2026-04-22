export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-neutral-200 dark:bg-white/10 ${className}`}
      aria-hidden
    />
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-6 rounded-xl border border-[#e5e7eb] bg-white px-5 py-4 dark:border-neutral-700 dark:bg-black sm:px-6">
        <div className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-8 w-12" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-16" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-24" />
        </div>
      </div>
      <div className="rounded-xl border border-[#e5e7eb] bg-white p-6 shadow-sm dark:border-neutral-700 dark:bg-black">
        <Skeleton className="mb-4 h-3 w-28" />
        <Skeleton className="h-10 w-full max-w-xl" />
      </div>
      <div className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-sm dark:border-neutral-700 dark:bg-black">
        <div className="px-6 py-3">
          <Skeleton className="h-3 w-20" />
        </div>
        <ul className="divide-y divide-[#e5e7eb] dark:divide-neutral-700">
          {[1, 2, 3].map((i) => (
            <li key={i} className="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-5 w-full max-w-md" />
                <Skeleton className="h-3 w-3/4 max-w-sm" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-16 rounded-lg" />
                <Skeleton className="h-9 w-24 rounded-lg" />
                <Skeleton className="h-9 w-16 rounded-lg" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-40" />
      <div className="rounded-xl border border-[#e5e7eb] bg-white p-6 shadow-sm dark:border-neutral-700 dark:bg-black sm:p-8">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-4 h-14 w-32 sm:h-16" />
      </div>
      <div className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-sm dark:border-neutral-700 dark:bg-black">
        <div className="px-6 py-3">
          <Skeleton className="h-3 w-36" />
        </div>
        <div className="p-6">
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-sm dark:border-neutral-700 dark:bg-black">
        <div className="px-6 py-3">
          <Skeleton className="h-3 w-28" />
        </div>
        <div className="space-y-3 px-6 py-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
    </div>
  )
}
