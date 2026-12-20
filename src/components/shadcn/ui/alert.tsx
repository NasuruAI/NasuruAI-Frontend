"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { publishToast } from "@/lib/api";
import { toastText } from "@/lib/ai/toastText";

/**
 * Inline alerts (design-system §8.1): icon, title, body, optional action.
 * Errors are toasts (see ErrorToast); a `danger` Alert is for an error the
 * user must act on in place, so it is announced assertively.
 */
const alertVariants = cva("flex w-full gap-3 rounded-r-md border p-4", {
  variants: {
    variant: {
      info: "border-info-line bg-info-bg text-info",
      success: "border-success-line bg-success-bg text-success",
      warning: "border-warning-line bg-warning-bg text-warning",
      danger: "border-danger-line bg-danger-bg text-danger",
    },
  },
  defaultVariants: {
    variant: "info",
  },
});

type AlertVariant = NonNullable<VariantProps<typeof alertVariants>["variant"]>;

const ICONS: Record<AlertVariant, typeof Info> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
};

function Alert({
  className,
  variant = "info",
  onDismiss,
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /** Adds a Dismiss button. */
    onDismiss?: () => void;
  }) {
  const tone = variant ?? "info";
  const Icon = ICONS[tone];
  return (
    <div
      data-slot="alert"
      data-variant={tone}
      role={tone === "danger" ? "alert" : "status"}
      className={cn(alertVariants({ variant: tone }), className)}
      {...props}
    >
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 flex-1 text-ink">{children}</div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="-mt-1 -mr-1 flex size-9 shrink-0 items-center justify-center rounded-r-sm text-muted hover:bg-surface"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="alert-title" className={cn("font-semibold", className)} {...props} />;
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("mt-1 text-body-s text-muted", className)}
      {...props}
    />
  );
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-action" className={cn("mt-3", className)} {...props} />;
}

/**
 * Reports an error as a toast while mounted (and again when its text
 * changes). Renders nothing: errors never sit inline in the page.
 */
function ErrorToast({ title, children }: { title: string; children?: React.ReactNode }) {
  const message = [title, toastText(children)].filter(Boolean).join(" ");
  React.useEffect(() => {
    publishToast(message);
  }, [message]);
  return null;
}

/** Full width, under the top bar (web.md §1.3). */
function Banner({
  variant = "info",
  children,
  action,
  onDismiss,
}: {
  variant?: AlertVariant;
  children: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
}) {
  const Icon = ICONS[variant];
  return (
    <div
      data-slot="banner"
      role={variant === "danger" ? "alert" : "status"}
      className={cn(
        "border-b",
        alertVariants({ variant }),
        "rounded-none border-x-0 border-t-0 p-0",
      )}
    >
      <div className="mx-auto flex w-full max-w-[1200px] items-center gap-3 px-4 py-2 md:px-8">
        <Icon aria-hidden className="size-5 shrink-0" />
        <p className="min-w-0 flex-1 text-body-s font-semibold text-ink">{children}</p>
        {action}
        {onDismiss && (
          <button
            type="button"
            aria-label="Dismiss"
            onClick={onDismiss}
            className="flex size-9 items-center justify-center rounded-r-sm hover:bg-surface"
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export {
  Alert,
  AlertTitle,
  AlertDescription,
  AlertAction,
  Banner,
  ErrorToast,
  alertVariants,
  type AlertVariant,
};
