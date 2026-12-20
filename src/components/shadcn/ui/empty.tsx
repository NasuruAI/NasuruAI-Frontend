import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Never blank: an icon, a title, one sentence, one action. */
function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex min-w-0 flex-col items-center rounded-r-lg border border-line bg-surface px-5 py-12 text-center shadow-e1 sm:px-8",
        className,
      )}
      {...props}
    />
  );
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex flex-col items-center text-center", className)}
      {...props}
    />
  );
}

const emptyMediaVariants = cva(
  "flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "mb-4 size-16 rounded-2xl bg-gradient-to-br from-brand-blue-soft to-brand-gold-soft text-accent ring-1 ring-line [&_svg:not([class*='size-'])]:size-8",
      },
    },
    defaultVariants: {
      variant: "icon",
    },
  },
);

function EmptyMedia({
  className,
  variant = "icon",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      aria-hidden
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  );
}

function EmptyTitle({ className, children, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2 data-slot="empty-title" className={cn("font-display text-h3", className)} {...props}>
      {children}
    </h2>
  );
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "mt-1 max-w-[46ch] text-body text-muted [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-accent",
        className,
      )}
      {...props}
    />
  );
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn("mt-5 flex w-full max-w-sm min-w-0 flex-col items-center gap-3", className)}
      {...props}
    />
  );
}

export { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia };
