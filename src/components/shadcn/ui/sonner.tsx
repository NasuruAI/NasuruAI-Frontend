"use client";

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * The app's one toast surface. Call sites use Sonner directly:
 *
 *   import { toast } from "sonner";
 *   toast.success("Passport uploaded");
 *   toast.error(error.message);
 *   toast("Plan archived", { action: { label: "Undo", onClick: restore } });
 *
 * Every colour is a Nasuru token, and the tokens flip between light and dark
 * underneath, so this needs no `theme` prop and no next-themes: ThemeToggle is
 * the only theme system. Sonner keeps its own polite live region mounted, so
 * toasts are announced without a second announcement from us.
 */
const Toaster = (props: ToasterProps) => (
  <Sonner
    className="toaster group"
    position="bottom-center"
    duration={5000}
    visibleToasts={3}
    richColors
    closeButton
    icons={{
      success: <CircleCheckIcon className="size-4" />,
      info: <InfoIcon className="size-4" />,
      warning: <TriangleAlertIcon className="size-4" />,
      error: <OctagonXIcon className="size-4" />,
      loading: <Loader2Icon className="size-4 animate-spin" />,
    }}
    style={
      {
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--popover-foreground)",
        "--normal-border": "var(--border)",
        "--success-bg": "var(--success-bg)",
        "--success-text": "var(--success)",
        "--success-border": "var(--success-line)",
        "--info-bg": "var(--info-bg)",
        "--info-text": "var(--info)",
        "--info-border": "var(--info-line)",
        "--warning-bg": "var(--warning-bg)",
        "--warning-text": "var(--warning)",
        "--warning-border": "var(--warning-line)",
        "--error-bg": "var(--danger-bg)",
        "--error-text": "var(--danger)",
        "--error-border": "var(--danger-line)",
        "--border-radius": "var(--radius)",
      } as React.CSSProperties
    }
    {...props}
  />
);

export { Toaster };
