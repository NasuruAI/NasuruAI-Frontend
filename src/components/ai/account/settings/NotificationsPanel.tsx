"use client";

/**
 * Settings → Notifications (web.md §12 "settings/notifications"): which
 * channel gets which kind of message, quiet hours, and the daily cap.
 */

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { useState } from "react";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { Switch } from "@/components/shadcn/ui/switch";
import { usePreferences, useSetPreference, useSetQuietHours } from "@/lib/ai/account";
import { WhatsAppSection } from "./WhatsAppSection";

export function NotificationsPanel() {
  const preferences = usePreferences();
  const setPreference = useSetPreference();
  const quietHours = useSetQuietHours();
  const [error, setError] = useState<string | null>(null);

  if (preferences.isPending) return <Skeleton className="h-60" />;
  if (preferences.isError || !preferences.data) {
    return <ErrorToast title="We couldn't load your notification settings." />;
  }
  const { channels, categories, quiet_hours, daily_cap, whatsapp } = preferences.data;

  function toggle(category: string, channel: string, enabled: boolean) {
    setError(null);
    setPreference.mutate(
      { category, channel, enabled },
      { onError: () => setError("That didn't save. Try again.") },
    );
  }

  return (
    <div className="space-y-8">
      {whatsapp && (
        // Keyed by the saved number so the form resets when it changes.
        <WhatsAppSection key={`${whatsapp.number}:${whatsapp.opted_in}`} whatsapp={whatsapp} />
      )}

      <section>
        <h2 className="text-h3 text-ink">What goes where</h2>
        <p className="mt-1 text-body-s text-muted">
          Up to {daily_cap} notifications a day in total, whichever channels you choose below.
        </p>
        {error && <ErrorToast title={error} />}
        <div className="mt-4 space-y-5">
          {categories.map((category) => (
            <div key={category.category} className="rounded-r-md border border-line p-4">
              <p className="font-semibold text-ink">{category.label}</p>
              <div className="mt-2 divide-y divide-line">
                {channels.map((channel) => {
                  const forcedEmail = category.always_email && channel.channel === "email";
                  return (
                    <Field
                      key={channel.channel}
                      orientation="horizontal"
                      className="min-h-11 justify-between gap-4 py-2"
                      data-disabled={forcedEmail || !channel.connected || setPreference.isPending}
                    >
                      <FieldContent>
                        <FieldLabel className="text-body font-normal">{channel.label}</FieldLabel>
                        <FieldDescription>
                          {channel.connected
                            ? undefined
                            : channel.channel !== "whatsapp" || !whatsapp
                              ? "Not connected yet"
                              : whatsapp.opted_in
                                ? "Starts as soon as we switch WhatsApp on"
                                : "Add your number above"}
                        </FieldDescription>
                      </FieldContent>
                      <Switch
                        checked={forcedEmail || Boolean(category.channels[channel.channel])}
                        onCheckedChange={(checked) =>
                          toggle(category.category, channel.channel, checked)
                        }
                        disabled={forcedEmail || !channel.connected || setPreference.isPending}
                      />
                    </Field>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-h3 text-ink">Quiet hours</h2>
        <p className="mt-1 text-body-s text-muted">
          No push, WhatsApp or Telegram messages in this window. Email and in-app still arrive.
        </p>
        <div className="mt-3 flex max-w-xs items-end gap-3">
          <Field>
            <FieldLabel>From</FieldLabel>
            <Input
              type="time"
              defaultValue={quiet_hours.start?.slice(0, 5) ?? ""}
              onBlur={(event) =>
                quietHours.mutate({ start: event.target.value || null, end: quiet_hours.end })
              }
            />
          </Field>
          <Field>
            <FieldLabel>To</FieldLabel>
            <Input
              type="time"
              defaultValue={quiet_hours.end?.slice(0, 5) ?? ""}
              onBlur={(event) =>
                quietHours.mutate({ start: quiet_hours.start, end: event.target.value || null })
              }
            />
          </Field>
        </div>
      </section>
    </div>
  );
}
