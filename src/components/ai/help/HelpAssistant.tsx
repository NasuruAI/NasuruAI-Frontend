"use client";

/**
 * The floating "Help" button on every app page. The chat (and its sheet) only
 * loads on the first tap, so it costs nothing on first paint. On /ai/help the
 * chat is the page, so the button steps aside.
 */

import { Button } from "@/components/shadcn/ui/button";
import { MessageCircleQuestion } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { OPEN_HELP_EVENT } from "@/lib/ai/help";

const HelpSheet = dynamic(() => import("./HelpSheet").then((m) => m.HelpSheet), { ssr: false });

export function HelpAssistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const show = () => {
      setLoaded(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_HELP_EVENT, show);
    return () => window.removeEventListener(OPEN_HELP_EVENT, show);
  }, []);

  if (pathname === "/ai/help") return null;

  return (
    <>
      <Button
        onClick={() => {
          setLoaded(true);
          setOpen(true);
        }}
        aria-label="Help and support"
        aria-haspopup="dialog"
        aria-expanded={open}
        className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 rounded-full shadow-e3 md:right-6 md:bottom-6"
      >
        <MessageCircleQuestion aria-hidden className="size-5" />
        <span className="hidden sm:inline">Help</span>
      </Button>
      {loaded && <HelpSheet open={open} onOpenChange={setOpen} />}
    </>
  );
}
