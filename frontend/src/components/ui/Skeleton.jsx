import { cn } from '@/utils'

export function Skeleton({ className }) {
  return <div className={cn('skeleton-pulse rounded-[6px] bg-[#f1f3f5]', className)} />
}

export function SkeletonCard() {
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-5">
      <Skeleton className="h-3 w-24 mb-3" />
      <Skeleton className="h-7 w-32 mb-2" />
      <Skeleton className="h-4 w-20" />
    </div>
  )
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 px-4 py-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16 ml-auto" />
        </div>
      ))}
    </div>
  )
}
