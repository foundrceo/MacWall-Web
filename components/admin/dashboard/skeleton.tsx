import { Skeleton } from "@/components/admin/ui"

/** First-load placeholder, laid out like the top of the real dashboard. */
export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading analytics" className="space-y-10">
      <div className="space-y-4">
        <StatsSkeleton />
        <PanelSkeleton />
      </div>
      <Skeleton className="h-8 w-full max-w-xl rounded-full" />
      <div className="space-y-4">
        <HeadingSkeleton />
        <StatsSkeleton />
        <div className="grid gap-4 lg:grid-cols-2">
          <PanelSkeleton />
          <PanelSkeleton />
        </div>
      </div>
    </div>
  )
}

function HeadingSkeleton() {
  return (
    <div>
      <Skeleton className="h-5 w-28" />
      <Skeleton className="mt-2 h-4 w-72 max-w-full" />
    </div>
  )
}

function StatsSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-line-soft bg-paper squircle">
      <div className="-mr-px -mb-px grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="border-r border-b border-line-soft p-4">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="mt-3.5 h-7 w-28" />
            <Skeleton className="mt-3 h-4 w-36 max-w-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

function PanelSkeleton() {
  return (
    <div className="rounded-card border border-line-soft bg-paper squircle">
      <div className="flex min-h-12 items-center justify-between border-b border-line-soft px-4 py-2.5">
        <div>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-1.5 h-3 w-48 max-w-full" />
        </div>
        <Skeleton className="h-4 w-16" />
      </div>
      <div className="p-4">
        <Skeleton className="h-[240px] w-full rounded-[10px]" />
      </div>
    </div>
  )
}
