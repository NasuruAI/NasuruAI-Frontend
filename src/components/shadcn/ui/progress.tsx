"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Progress as ProgressPrimitive } from "radix-ui";

/**
 * A progress bar. Give it a `label` to show "label … 64%" above the bar
 * (the label also names it for screen readers); it turns green when full.
 */
function Progress({
  className,
  value,
  max = 100,
  label,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & { label?: string }) {
  const percent = Math.max(0, Math.min(100, Math.round(((value ?? 0) / (max || 1)) * 100)));
  const bar = (
    <ProgressPrimitive.Root
      data-slot="progress"
      // Upstream drops `value` here, so screen readers never heard the amount.
      value={value}
      max={max}
      aria-label={label}
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-sunken",
        !label && className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full w-full flex-1 transition-transform duration-m-base ease-m",
          label && percent >= 100 ? "bg-success" : "bg-primary",
        )}
        style={{ transform: `translateX(-${100 - percent}%)` }}
      />
    </ProgressPrimitive.Root>
  );
  if (!label) return bar;
  return (
    <div data-slot="progress-field" className={className}>
      <div className="mb-1 flex items-baseline justify-between text-body-s text-muted">
        <span>{label}</span>
        <span className="text-metric-s tabular-nums text-ink">{percent}%</span>
      </div>
      {bar}
    </div>
  );
}

export { Progress };
