"use client";

/**
 * The bottom bar's "More" sheet. Its own module so the shell loads the Radix
 * dialog stack after first paint; the sheet is invisible until "More" is
 * tapped, by which time the chunk is long since loaded.
 */

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/ui/sheet";

export function MoreSheet({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-[400px]">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="font-display text-h3">Menu</SheetTitle>
          <SheetDescription>Everything in Nasuru AI, in one tap.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
