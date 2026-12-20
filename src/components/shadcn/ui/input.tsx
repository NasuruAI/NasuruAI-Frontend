"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

import { useFieldControl } from "@/components/shadcn/ui/field-context";

/**
 * Nasuru field look (design-system §8.1): 44 px tall, 16 px text everywhere
 * (prevents iOS zoom), `danger` border when invalid. Focus uses the product's
 * one global `:focus-visible` outline, so no ring here.
 */
const controlClass = cn(
  "w-full min-w-0 rounded-r-sm border border-field-line bg-surface px-3 text-body text-ink",
  "placeholder:text-subtle transition-colors duration-m-fast ease-m hover:border-line-strong",
  "disabled:cursor-not-allowed disabled:bg-sunken disabled:text-muted",
  "aria-invalid:border-danger",
);

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  const control = useFieldControl(props);
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        controlClass,
        "h-11 read-only:bg-sunken",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-body-s file:font-semibold file:text-ink",
        className,
      )}
      {...control}
    />
  );
}

export { Input, controlClass };
