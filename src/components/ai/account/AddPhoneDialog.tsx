"use client";

/**
 * The "add your phone number" dialog, loaded only when it opens (it carries
 * the sign-in form). The number is checked with a WhatsApp code, like phone
 * sign-in, and then signs in to this same account. Ticking the box also sends
 * the account's updates to it on WhatsApp.
 */

import { useState } from "react";
import { Button } from "@/components/shadcn/ui/button";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import { Field, FieldLabel } from "@/components/shadcn/ui/field";
import { useAnnouncer } from "@/components/ai/Announcer";
import { PhoneFlow } from "@/components/ai/auth/PhoneFlow";
import { usePreferences } from "@/lib/ai/account";
import { addPhoneToAccount } from "@/lib/ai/auth";

export function AddPhoneDialog({
  onClose,
  onAdded,
}: {
  /** "Not now", Escape or the close button. */
  onClose: () => void;
  onAdded: () => Promise<void>;
}) {
  const { announce } = useAnnouncer();
  const [whatsappUpdates, setWhatsappUpdates] = useState(false);
  // The WhatsApp number from notification settings, offered with one tap.
  const whatsapp = usePreferences().data?.whatsapp;
  const suggested = whatsapp?.number
    ? { number: whatsapp.number, label: `${whatsapp.number_display}, your WhatsApp updates number` }
    : undefined;

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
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
          suggested={suggested}
          confirm={async (phone, code) => {
            await addPhoneToAccount({ phone, code, whatsapp_updates: whatsappUpdates });
            announce("Phone number added");
            await onAdded();
          }}
        />
        <Button type="button" variant="tertiary" className="w-full" onClick={onClose}>
          Not now
        </Button>
      </DialogContent>
    </Dialog>
  );
}
