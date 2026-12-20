import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

/**
 * Status pills (design-system §8.1). A badge labels, it is never interactive;
 * status badges carry an icon and a word, never colour alone.
 */
const badgeVariants = cva(
  "inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border px-2.5 text-caption font-semibold whitespace-nowrap [&>svg]:pointer-events-none [&>svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        neutral: "border-line bg-sunken text-muted",
        success: "border-success-line bg-success-bg text-success",
        info: "border-info-line bg-info-bg text-info",
        warning: "border-warning-line bg-warning-bg text-warning",
        danger: "border-danger-line bg-danger-bg text-danger",
        accent: "border-transparent bg-accent-soft text-accent",
        // The strongest form (e.g. "Blocked for your nationality").
        destructive: "border-danger bg-danger text-on-danger",
        outline: "border-line bg-surface text-ink",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

function Badge({
  className,
  variant = "neutral",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

/** A count, e.g. unread notifications. Renders nothing at zero. */
function CountBadge({
  count,
  label,
  className,
}: {
  count: number;
  label: string;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      data-slot="count-badge"
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-caption font-semibold tabular-nums text-on-danger",
        className,
      )}
    >
      <span aria-hidden>{count > 99 ? "99+" : count}</span>
      <span className="sr-only">
        {count} {label}
      </span>
    </span>
  );
}

export { Badge, CountBadge, badgeVariants, type BadgeVariant };
