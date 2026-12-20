import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";
import { Spinner } from "@/components/shadcn/ui/spinner";

/**
 * Buttons (design-system §8.1). One `default` (brand red) per view.
 * Heights: sm 36, default 44, lg 52 — default is the touch minimum.
 * Focus is the global `:focus-visible` outline, so no rings here.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition-colors duration-m-fast ease-m disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-e1 hover:bg-accent-hover",
        outline:
          "border border-field-line bg-surface text-ink hover:border-line-strong hover:bg-sunken",
        tertiary: "text-primary hover:bg-accent-soft",
        destructive: "bg-danger text-on-danger hover:opacity-90",
        // The amber CTA from the travel system ("Book now", "Upgrade").
        gold: "bg-brand-gold-on-ink text-ink shadow-e1 hover:opacity-90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-sunken",
        ghost: "text-ink hover:bg-sunken",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-4 text-body",
        xs: "h-7 gap-1 px-2 text-caption [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-3 text-body-s",
        lg: "h-13 px-5 text-body-l",
        icon: "size-11",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9",
        "icon-lg": "size-13",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Disables the button and swaps its icon for a spinner; the label stays so the width never jumps. */
    loading?: boolean;
  };

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  type,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading || undefined}
      className={cn(
        buttonVariants({ variant, size }),
        loading && "[&>svg:not([data-slot=spinner])]:hidden",
        className,
      )}
      {...(asChild ? {} : { type: type ?? "button", disabled: disabled || loading })}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Spinner aria-hidden />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants, type ButtonProps };
