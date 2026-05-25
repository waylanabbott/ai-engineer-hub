import { Skeleton } from "@/components/ui/skeleton";

export default function CurriculumLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-56" />
      </div>
      <Skeleton className="h-24 w-full rounded-xl" />
      <div className="flex gap-6">
        <div className="hidden w-60 shrink-0 space-y-4 md:block">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-8 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-7 w-12 rounded-full" />
            <Skeleton className="h-7 w-12 rounded-full" />
            <Skeleton className="h-7 w-12 rounded-full" />
          </div>
          <Skeleton className="h-8 w-32" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-7 w-14 rounded-full" />
            <Skeleton className="h-7 w-14 rounded-full" />
            <Skeleton className="h-7 w-16 rounded-full" />
            <Skeleton className="h-7 w-16 rounded-full" />
          </div>
        </div>
        <div className="flex-1 space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
