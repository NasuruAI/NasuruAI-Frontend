"use client";

import { Check, Copy, Printer } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/shadcn/ui/button";

/** Copy the page's link, or print it (Save as PDF gives the resume). */
export function ProfileActions() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          void navigator.clipboard?.writeText(window.location.href).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          });
        }}
      >
        {copied ? (
          <Check aria-hidden className="size-4" />
        ) : (
          <Copy aria-hidden className="size-4" />
        )}
        {copied ? "Link copied" : "Copy link"}
      </Button>
      <Button type="button" size="sm" onClick={() => window.print()}>
        <Printer aria-hidden className="size-4" />
        Save as PDF
      </Button>
    </div>
  );
}
