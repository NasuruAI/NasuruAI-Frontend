"use client";

/**
 * shadcn Field, wired for Nasuru (design-system §8.1).
 *
 * The label sits above the control, never inside it as a placeholder; helper
 * and error text sit below. Unlike upstream, a `Field` hands its parts matching
 * ids through context, so call sites never wire `htmlFor`/`aria-describedby` by
 * hand: `FieldLabel` points at the control, and the control (Input, Textarea,
 * NativeSelect, Checkbox, Switch, InputOTP, RadioGroup) is described by
 * whichever `FieldDescription`/`FieldError` are actually rendered, and marked
 * `aria-invalid` when the Field has `data-invalid`. An explicit prop on a part
 * always wins over the context value.
 */

import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { CircleAlert } from "lucide-react";
import { useCallback, useContext, useEffect, useId, useMemo, useState } from "react";

import {
  FieldContext,
  type FieldContextValue,
  useFieldControl,
} from "@/components/shadcn/ui/field-context";
import { Label } from "@/components/shadcn/ui/label";
import { Separator } from "@/components/shadcn/ui/separator";

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex min-w-0 flex-col gap-4",
        "has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className,
      )}
      {...props}
    />
  );
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-1.5 font-semibold text-ink",
        "data-[variant=legend]:text-body",
        "data-[variant=label]:text-body-s",
        className,
      )}
      {...props}
    />
  );
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-5 data-[slot=checkbox-group]:gap-3 [&>[data-slot=field-group]]:gap-4",
        className,
      )}
      {...props}
    />
  );
}

const fieldVariants = cva("group/field flex w-full gap-1.5", {
  variants: {
    orientation: {
      vertical: ["flex-col [&>*]:w-full [&>.sr-only]:w-auto"],
      horizontal: [
        "flex-row items-center gap-3",
        "[&>[data-slot=field-label]]:flex-auto",
        "has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio],[role=switch]]:mt-0.5",
      ],
      responsive: [
        "flex-col @md/field-group:flex-row @md/field-group:items-center [&>*]:w-full @md/field-group:[&>*]:w-auto [&>.sr-only]:w-auto",
        "@md/field-group:[&>[data-slot=field-label]]:flex-auto",
        "@md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
      ],
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
});

function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  const base = useId();
  const [parts, setParts] = useState({ description: 0, error: 0 });
  const invalid = props["data-invalid" as keyof typeof props] as unknown;
  const isInvalid = invalid === true || invalid === "true";

  // Stable across renders: parts register once on mount, not on every change
  // to the set of parts (which would re-register and loop).
  const register = useCallback((part: "description" | "error") => {
    setParts((current) => ({ ...current, [part]: current[part] + 1 }));
    return () => setParts((current) => ({ ...current, [part]: current[part] - 1 }));
  }, []);

  const value = useMemo<FieldContextValue>(() => {
    const descriptionId = `${base}-description`;
    const errorId = `${base}-error`;
    const describedBy =
      [parts.error ? errorId : null, parts.description ? descriptionId : null]
        .filter(Boolean)
        .join(" ") || undefined;
    return {
      controlId: `${base}-control`,
      descriptionId,
      errorId,
      invalid: isInvalid,
      describedBy,
      register,
    };
  }, [base, parts, isInvalid, register]);

  return (
    <FieldContext.Provider value={value}>
      <div
        role="group"
        data-slot="field"
        data-orientation={orientation}
        className={cn(fieldVariants({ orientation }), className)}
        {...props}
      />
    </FieldContext.Provider>
  );
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn("group/field-content flex flex-1 flex-col gap-1 leading-snug", className)}
      {...props}
    />
  );
}

function FieldLabel({ className, htmlFor, ...props }: React.ComponentProps<typeof Label>) {
  const field = useContext(FieldContext);
  return (
    <Label
      data-slot="field-label"
      htmlFor={htmlFor ?? field?.controlId}
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 text-body-s leading-snug font-semibold text-ink group-data-[disabled=true]/field:opacity-50",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-r-md has-[>[data-slot=field]]:border has-[>[data-slot=field]]:border-line [&>*]:data-[slot=field]:p-4",
        "has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5",
        className,
      )}
      {...props}
    />
  );
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 text-body-s leading-snug font-semibold text-ink group-data-[disabled=true]/field:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

/** Registers a part with the enclosing Field so the control is described by it. */
function useRegister(part: "description" | "error", rendered: boolean) {
  const field = useContext(FieldContext);
  const register = field?.register;
  useEffect(() => {
    if (!register || !rendered) return;
    return register(part);
  }, [register, part, rendered]);
  return field;
}

function FieldDescription({ className, id, ...props }: React.ComponentProps<"p">) {
  const field = useRegister("description", true);
  return (
    <p
      data-slot="field-description"
      id={id ?? field?.descriptionId}
      className={cn(
        "text-body-s leading-normal font-normal text-muted group-has-[[data-orientation=horizontal]]/field:text-balance",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-ink",
        className,
      )}
      {...props}
    />
  );
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode;
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "relative -my-2 h-5 text-body-s group-data-[variant=outline]/field-group:-mb-2",
        className,
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span
          className="relative mx-auto block w-fit bg-background px-2 text-muted"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  );
}

/**
 * The error under a control: a `danger` line with an icon, read with the field
 * (via the control's `aria-describedby`). Renders nothing when there is no
 * message, so it can always be present: `<FieldError>{error}</FieldError>`.
 */
function FieldError({
  className,
  children,
  errors,
  id,
  ...props
}: React.ComponentProps<"p"> & {
  errors?: Array<{ message?: string } | undefined>;
}) {
  const content = useMemo(() => {
    if (children) return children;
    if (!errors?.length) return null;
    const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()];
    if (uniqueErrors.length === 1) return uniqueErrors[0]?.message;
    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map((error, index) => error?.message && <li key={index}>{error.message}</li>)}
      </ul>
    );
  }, [children, errors]);

  const field = useRegister("error", Boolean(content));
  if (!content) return null;

  return (
    <p
      data-slot="field-error"
      id={id ?? field?.errorId}
      className={cn("flex items-start gap-1.5 text-body-s font-normal text-danger", className)}
      {...props}
    >
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0">{content}</span>
    </p>
  );
}

/** Counter tone: `warning` from 90% of the limit, `danger` over it. */
function counterTone(length: number, max: number): "ok" | "warning" | "danger" {
  if (length > max) return "danger";
  if (length >= Math.ceil(max * 0.9)) return "warning";
  return "ok";
}

/**
 * A character counter matching the target limit exactly ("412 / 500"). Going
 * over is allowed while typing, so a paste isn't silently cut: the counter turns
 * red and says so. Put it beside the label: `<FieldLabel>…</FieldLabel>` inside a
 * `flex justify-between` row, or as the label's sibling in a horizontal Field.
 */
function FieldCounter({
  length,
  max,
  className,
  ...props
}: React.ComponentProps<"span"> & { length: number; max: number }) {
  const tone = counterTone(length, max);
  return (
    <span
      data-slot="field-counter"
      aria-live={tone === "ok" ? undefined : "polite"}
      className={cn(
        "text-metric-s tabular-nums",
        tone === "ok" && "text-muted",
        tone === "warning" && "text-warning",
        tone === "danger" && "text-danger",
        className,
      )}
      {...props}
    >
      {length} / {max}
      {tone === "danger" && <span className="sr-only"> — {length - max} over the limit</span>}
    </span>
  );
}

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
  FieldCounter,
  counterTone,
  useFieldControl,
};
