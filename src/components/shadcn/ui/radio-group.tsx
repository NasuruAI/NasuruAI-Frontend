"use client";

import { cn } from "@/lib/utils";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import * as React from "react";

import { useFieldControl } from "@/components/shadcn/ui/field-context";

type RootProps = React.ComponentProps<typeof RadioGroupPrimitive.Root>;

/**
 * Typed over its values (upstream is plain `string`), so a union like
 * `"yes" | "no"` flows into `onValueChange` without casts. `""` means nothing
 * is chosen yet.
 */
function RadioGroup<T extends string = string>({
  className,
  value,
  defaultValue,
  onValueChange,
  ...props
}: Omit<RootProps, "value" | "defaultValue" | "onValueChange"> & {
  value?: T | "";
  defaultValue?: T;
  onValueChange?: (value: T) => void;
}) {
  // A group is labelled by its FieldLegend; only the description/invalid state
  // come from an enclosing Field (each item keeps its own id).
  const control = useFieldControl(props, { withId: false });
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("grid gap-0", className)}
      value={value}
      defaultValue={defaultValue}
      // Radix only ever reports a value one of our items carries.
      onValueChange={onValueChange as ((value: string) => void) | undefined}
      {...control}
    />
  );
}

/** 24 px radio (design-system §8.1); pair it with a FieldLabel in a horizontal Field. */
function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  // Each item sits in its own horizontal Field, whose FieldLabel points here.
  const control = useFieldControl(props);
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "aspect-square size-6 shrink-0 rounded-full border border-field-line bg-surface transition-colors duration-m-fast ease-m",
        "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger data-[state=checked]:border-primary",
        className,
      )}
      {...control}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="relative flex items-center justify-center"
      >
        <span aria-hidden className="size-3 rounded-full bg-primary" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
