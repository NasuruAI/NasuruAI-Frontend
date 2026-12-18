"use client";

/**
 * The context a `Field` hands its control (see field.tsx). Kept apart from the
 * Field parts, with no imports of its own, so that controls (Input, Checkbox…)
 * used outside forms, like the always-mounted sidebar's search, don't pull the
 * label, separator and error icon onto every page.
 */

import { createContext, useContext } from "react";

export type FieldContextValue = {
  controlId: string;
  descriptionId: string;
  errorId: string;
  invalid: boolean;
  register: (part: "description" | "error") => () => void;
  describedBy: string | undefined;
};

export const FieldContext = createContext<FieldContextValue | null>(null);

type ControlProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
};

/**
 * The ids and invalid state a control inside a `Field` should carry. Outside a
 * Field it returns the props untouched.
 */
export function useFieldControl<P extends ControlProps>(props: P, { withId = true } = {}): P {
  const field = useContext(FieldContext);
  if (!field) return props;
  return {
    ...props,
    id: props.id ?? (withId ? field.controlId : undefined),
    "aria-describedby": props["aria-describedby"] ?? field.describedBy,
    "aria-invalid": props["aria-invalid"] ?? (field.invalid ? true : undefined),
  };
}
