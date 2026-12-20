"use client";

import { cn } from "@/lib/utils";
import { Switch as SwitchPrimitive } from "radix-ui";
import * as React from "react";

import { useFieldControl } from "@/components/shadcn/ui/field-context";

function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default";
}) {
  const control = useFieldControl(props);
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch inline-flex shrink-0 items-center rounded-full border transition-colors duration-m-fast ease-m",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "data-[size=default]:h-7 data-[size=default]:w-12 data-[size=sm]:h-5 data-[size=sm]:w-9",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=unchecked]:border-field-line data-[state=unchecked]:bg-sunken",
        className,
      )}
      {...control}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-full bg-surface shadow-e1 transition-transform duration-m-fast ease-m",
          "group-data-[size=default]/switch:size-5 group-data-[size=sm]/switch:size-3.5",
          "data-[state=checked]:translate-x-6 data-[state=unchecked]:translate-x-1 group-data-[size=sm]/switch:data-[state=checked]:translate-x-4.5 group-data-[size=sm]/switch:data-[state=unchecked]:translate-x-0.5",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
