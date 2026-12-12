import { Skeleton } from "@/components/admin/ui"

/** Shown while a page's code loads; each page then draws its own skeleton. */
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="mx-auto w-full max-w-[1200px] px-4 pt-6 sm:px-6 lg:px-10 lg:pt-10"
    >
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-3 h-4 w-72 max-w-full" />
      <Skeleton className="mt-7 h-[112px] rounded-card" />
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Skeleton className="h-72 rounded-card" />
        <Skeleton className="h-72 rounded-card" />
      </div>
    </div>
  )
}
