import { cn } from "@/lib/utils";

/** Shaped like what it stands in for, so nothing jumps when data arrives. */
function Skeleton({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="skeleton"
      aria-hidden
      className={cn(
        "block animate-pulse rounded-r-sm bg-sunken motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}

function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <span aria-hidden className={cn("block space-y-2", className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={cn("h-4", index === lines - 1 ? "w-2/3" : "w-full")} />
      ))}
    </span>
  );
}

export { Skeleton, SkeletonText };
