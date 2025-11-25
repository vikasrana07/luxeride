import { Skeleton } from "./skeleton"

export function SkeletonCard() {
  return (
    <div className="bg-brand-secondary p-4 rounded-lg shadow-lg animate-pulse">
      <Skeleton className="w-full h-40 rounded-lg mb-4" />
      <Skeleton className="h-5 w-2/3 mb-2" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  )
}

export function SkeletonListItem() {
  return (
    <div className="flex items-center gap-4 py-3">
      <Skeleton className="w-12 h-12 rounded-full" />
      <div className="flex-1">
        <Skeleton className="h-4 w-2/3 mb-2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  )
}

export function SkeletonAvatarLarge() {
  return <Skeleton className="w-20 h-20 rounded-full" />
}

export function SkeletonButton() {
  return <Skeleton className="w-32 h-10 rounded-md" />
}

export function SkeletonBookingItem() {
  return (
    <div className="bg-brand-secondary rounded-lg shadow-lg overflow-hidden md:flex animate-pulse">
      <Skeleton className="w-full md:w-1/3 h-64" />
      <div className="p-6 flex-grow space-y-4">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-10 w-1/3 rounded-md" />
      </div>
    </div>
  )
}
