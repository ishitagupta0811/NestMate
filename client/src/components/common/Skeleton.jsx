// components/common/Skeleton.jsx: grey placeholder shapes shown while data loads.
// They have the same layout as the real content, so the page doesn't "jump" when data arrives.
export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-ink/10 ${className}`} />;
}

// Same shape as a ListingCard (Browse page)
export function ListingCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <Skeleton className="h-44 rounded-none" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

// Same shape as the Listing detail page
export function ListingDetailSkeleton() {
  return (
    <div className="page">
      <Skeleton className="h-4 w-28" />
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Skeleton className="h-72 w-full rounded-2xl md:h-96" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    </div>
  );
}

// Same shape as one row on the My listings page
export function MyListingSkeleton() {
  return (
    <div className="card flex flex-col gap-4 p-4 sm:flex-row">
      <Skeleton className="h-32 w-full rounded-xl sm:w-44" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-8 w-3/4" />
      </div>
    </div>
  );
}
