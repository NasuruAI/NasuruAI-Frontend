"use client";

import { cn } from "@/lib/utils";
import { OTPInput, OTPInputContext } from "input-otp";
import { MinusIcon } from "lucide-react";
import * as React from "react";

import { useFieldControl } from "@/components/shadcn/ui/field-context";

/**
 * Code entry (design-system §8.1): one real input carries
 * `autocomplete="one-time-code"` so the phone can offer the SMS code, and
 * pasting a whole code fills every cell. Digits only by default.
 */
function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string;
}) {
  const control = useFieldControl(props);
  return (
    <OTPInput
      data-slot="input-otp"
      inputMode="numeric"
      pattern="^[0-9]*$"
      autoComplete="one-time-code"
      containerClassName={cn(
        "group/otp flex items-center gap-2 has-disabled:opacity-50",
        containerClassName,
      )}
      // The active slot draws the focus outline, not the invisible real input.
      className={cn("disabled:cursor-not-allowed focus-visible:outline-none", className)}
      {...control}
    />
  );
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  );
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number;
}) {
  const inputOTPContext = React.useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative flex h-14 w-12 items-center justify-center rounded-r-sm border border-field-line bg-surface text-metric tabular-nums text-ink transition-colors duration-m-fast ease-m",
        "aria-invalid:border-danger group-has-[[aria-invalid=true]]/otp:border-danger",
        "data-[active=true]:z-10 data-[active=true]:outline-2 data-[active=true]:outline-offset-2 data-[active=true]:outline-focus",
        className,
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-6 w-px animate-pulse bg-foreground" />
        </div>
      )}
    </div>
  );
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" {...props}>
      <MinusIcon />
    </div>
  );
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
