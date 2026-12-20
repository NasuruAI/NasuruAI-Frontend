"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

import { useFieldControl } from "@/components/shadcn/ui/field-context";
import { controlClass } from "@/components/shadcn/ui/input";

function Textarea({ className, rows = 4, ...props }: React.ComponentProps<"textarea">) {
  const control = useFieldControl(props);
  return (
    <textarea
      data-slot="textarea"
      rows={rows}
      className={cn(controlClass, "flex py-2.5 read-only:bg-sunken", className)}
      {...control}
    />
  );
}

export { Textarea };
