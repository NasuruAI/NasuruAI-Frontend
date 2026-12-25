"use client";

/**
 * Accounts made with an email before phone sign-in have no verified number.
 * This asks them for one: a dialog that opens on its own (once the welcome
 * tour is done, and at most every few days after "Not now"), and that the
 * "Add your number" banner opens at any time.
 *
 * The number is checked with a WhatsApp code, like phone sign-in, and then
 * signs in to this same account. Ticking the box also sends the account's
 * updates to it on WhatsApp.
 */

import { useEffect, useState, useSyncExternalStore } from "react";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import { Field, FieldLabel } from "@/components/shadcn/ui/field";
import { Button } from "@/components/shadcn/ui/button";
import { useAnnouncer } from "@/components/ai/Announcer";
import { PhoneFlow } from "@/components/ai/auth/PhoneFlow";
import { hasSeenTour } from "@/components/ai/onboarding/WelcomeTour";
import { addPhoneToAccount } from "@/lib/ai/auth";
import { useSession } from "@/lib/auth/SessionProvider";
import type { SessionUser } from "@/lib/auth/store";

const SNOOZE_KEY = "nasuru.ai.add-phone-snoozed-until";
export const SNOOZE_DAYS = 3;
export const OPEN_ADD_PHONE_EVENT = "nasuru:open-add-phone";

/** Open the dialog from anywhere (the banner, settings). */
export function openAddPhone() {
  window.dispatchEvent(new Event(OPEN_ADD_PHONE_EVENT));
}

/** An account that should be asked for a number. */
export function needsPhone(user: SessionUser | undefined | null): boolean {
  return Boolean(user && !user.phone_verified_at);
}

function snoozedUntil(): number {
  try {
    return Number(window.localStorage.getItem(SNOOZE_KEY) ?? 0) || 0;
  } catch {
    // Storage blocked: never open on its own, so it can't nag on every page.
    return Number.POSITIVE_INFINITY;
  }
}

function snooze() {
  try {
    window.localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DAYS * 24 * 60 * 60 * 1000));
  } catch {
    // Private mode: it simply asks again next visit.
  }
}

const noop = () => () => {};

export function AddPhonePrompt() {
  const { session, refresh } = useSession();
  const { announce } = useAnnouncer();
  const user = session?.user;
  const needed = needsPhone(user);
  // "auto" until the person opens or closes it: then it does what they chose.
  const [choice, setChoice] = useState<"auto" | "open" | "closed">("auto");
  const [whatsappUpdates, setWhatsappUpdates] = useState(false);
  // A fresh flow each time the dialog opens.
  const [attempt, setAttempt] = useState(0);

  // Opens on its own once the welcome tour is done and "Not now" has expired.
  const due = useSyncExternalStore(
    noop,
    () => (user ? hasSeenTour(user.id) && Date.now() >= snoozedUntil() : false),
    () => false,
  );
  const open = choice === "open" || (choice === "auto" && needed && due);

  useEffect(() => {
    const show = () => {
      setAttempt((value) => value + 1);
      setChoice("open");
    };
    window.addEventListener(OPEN_ADD_PHONE_EVENT, show);
    return () => window.removeEventListener(OPEN_ADD_PHONE_EVENT, show);
  }, []);

  if (!needed) return null;

  const close = () => {
    snooze();
    setChoice("closed");
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setChoice("open") : close())}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add your phone number</DialogTitle>
          <DialogDescription>
            We&apos;ll check it with a code on WhatsApp. You can then sign in with it as well as
            your email, and we can reach you about deadlines.
          </DialogDescription>
        </DialogHeader>
        <Field orientation="horizontal" className="items-start">
          <Checkbox
            id="add-phone-whatsapp"
            checked={whatsappUpdates}
            onCheckedChange={(checked) => setWhatsappUpdates(checked === true)}
          />
          <FieldLabel htmlFor="add-phone-whatsapp" className="text-body-s font-normal">
            Also send my deadline reminders and updates to this number on WhatsApp
          </FieldLabel>
        </Field>
        <PhoneFlow
          key={attempt}
          confirm={async (phone, code) => {
            await addPhoneToAccount({ phone, code, whatsapp_updates: whatsappUpdates });
            announce("Phone number added");
            setChoice("closed");
            await refresh();
          }}
        />
        <Button type="button" variant="tertiary" className="w-full" onClick={close}>
          Not now
        </Button>
      </DialogContent>
    </Dialog>
  );
}
