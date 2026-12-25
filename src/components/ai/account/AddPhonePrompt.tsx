"use client";

/**
 * Accounts made with an email before phone sign-in have no verified number.
 * This asks them for one: the dialog opens on its own (once the welcome tour
 * is done, and at most every few days after "Not now"), and the "Add your
 * number" banner opens it at any time.
 *
 * Only this light part is in the shell on every page; the dialog, which
 * carries the sign-in form, is loaded when it opens.
 */

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { hasSeenTour } from "@/components/ai/onboarding/WelcomeTour";
import { useSession } from "@/lib/auth/SessionProvider";
import { needsPhone, OPEN_ADD_PHONE_EVENT, snooze, snoozedUntil } from "./add-phone";

const AddPhoneDialog = dynamic(() => import("./AddPhoneDialog").then((m) => m.AddPhoneDialog), {
  ssr: false,
});

const noop = () => () => {};

export function AddPhonePrompt() {
  const { session, refresh } = useSession();
  const user = session?.user;
  const needed = needsPhone(user);
  // "auto" until the person opens or closes it: then it does what they chose.
  const [choice, setChoice] = useState<"auto" | "open" | "closed">("auto");
  // A fresh form each time it opens.
  const [attempt, setAttempt] = useState(0);

  // Opens on its own once the welcome tour is done and "Not now" has expired.
  const due = useSyncExternalStore(
    noop,
    () => (user ? hasSeenTour(user.id) && Date.now() >= snoozedUntil() : false),
    () => false,
  );
  const open = needed && (choice === "open" || (choice === "auto" && due));

  useEffect(() => {
    const show = () => {
      setAttempt((value) => value + 1);
      setChoice("open");
    };
    window.addEventListener(OPEN_ADD_PHONE_EVENT, show);
    return () => window.removeEventListener(OPEN_ADD_PHONE_EVENT, show);
  }, []);

  if (!open) return null;
  return (
    <AddPhoneDialog
      key={attempt}
      onClose={() => {
        snooze();
        setChoice("closed");
      }}
      onAdded={async () => {
        setChoice("closed");
        await refresh();
      }}
    />
  );
}
