"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/ui/sheet";
import Link from "next/link";
import { CONTACT } from "@/lib/company";
import { HelpChat, WhatsAppButton } from "./HelpChat";

export function HelpSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-105">
        <SheetHeader className="gap-2 border-b border-border">
          <SheetTitle className="font-display text-h3">Help &amp; support</SheetTitle>
          <SheetDescription>
            Answers from Nasuru&apos;s verified pages. Prefer a person? Our team is on WhatsApp,{" "}
            {CONTACT.hours}.
          </SheetDescription>
          <div className="flex flex-wrap items-center gap-2">
            <WhatsAppButton label="Talk to a person" />
            <Link
              href="/ai/help"
              onClick={() => onOpenChange(false)}
              className="text-body-s text-accent underline underline-offset-3"
            >
              All help options
            </Link>
          </div>
        </SheetHeader>
        <HelpChat className="flex-1" />
      </SheetContent>
    </Sheet>
  );
}
