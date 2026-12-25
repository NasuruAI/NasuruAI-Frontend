"use client";

/**
 * "Share your profile", beside the profile: turns the shareable page on or
 * off, gives its link (copy, open), and sets what it shows: a headline, an
 * About, which sections, and whether email and phone appear. Off until the
 * candidate turns it on; the link can be replaced to cut off old copies.
 */

import { Check, Copy, ExternalLink, Link2 } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/shadcn/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/ui/card";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Textarea } from "@/components/shadcn/ui/textarea";
import {
  type PublicProfileChanges,
  useNewProfileLink,
  usePublicProfileSettings,
  useUpdatePublicProfile,
} from "@/lib/ai/public-profile-settings";
import {
  PROFILE_SECTIONS,
  type ProfileSection,
  type PublicProfileSettings,
} from "@/lib/ai/public-profile";

export function ShareProfileCard() {
  const settings = usePublicProfileSettings();
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link2 aria-hidden className="size-5 text-subtle" />
          Share your profile
        </CardTitle>
        <CardDescription>
          A page with your confirmed experience, education and skills, like an online CV. Save it as
          a PDF for a resume.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {settings.isPending ? (
          <Skeleton className="h-10 w-full" />
        ) : settings.data ? (
          <ShareControls key={settings.data.slug} state={settings.data} />
        ) : (
          <p className="text-body-s text-muted">Sharing isn&apos;t available right now.</p>
        )}
      </CardContent>
    </Card>
  );
}

function ShareControls({ state }: { state: PublicProfileSettings }) {
  const update = useUpdatePublicProfile();
  const newLink = useNewProfileLink();
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = (changes: PublicProfileChanges, then?: () => void) => {
    setError(null);
    update.mutate(changes, {
      onSuccess: () => then?.(),
      onError: () => setError("That didn't save. Try again."),
    });
  };

  if (!state.enabled) {
    return (
      <div className="space-y-3">
        <p className="text-body-s text-muted">
          Off. Nobody can see it until you turn it on. Your email and phone stay hidden unless you
          choose to show them.
        </p>
        <Button
          className="w-full"
          loading={update.isPending}
          onClick={() => save({ enabled: true })}
        >
          Turn on sharing
        </Button>
        {error && (
          <p role="alert" className="text-body-s text-danger">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-caption font-semibold text-muted">Your link</p>
        <div className="mt-1 flex items-center gap-2">
          <Input
            readOnly
            value={state.url}
            aria-label="Your profile link"
            className="text-body-s"
          />
          <Button
            size="icon-sm"
            variant="outline"
            aria-label={copied ? "Link copied" : "Copy link"}
            onClick={() => {
              void navigator.clipboard?.writeText(state.url).then(() => {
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
          </Button>
        </div>
        <p className="mt-1 text-caption text-muted">
          {state.view_count === 1 ? "Viewed once" : `Viewed ${state.view_count} times`}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline">
          <a href={state.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden className="size-4" />
            View page
          </a>
        </Button>
        <Button size="sm" variant="tertiary" onClick={() => setEditing((value) => !value)}>
          {editing ? "Close" : "Edit what it shows"}
        </Button>
      </div>

      {editing && (
        <ShareForm
          state={state}
          saving={update.isPending}
          onSave={(changes) => save(changes, () => setEditing(false))}
        />
      )}

      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-body-s">
        <button
          type="button"
          className="font-semibold text-accent underline-offset-3 hover:underline disabled:opacity-60"
          disabled={newLink.isPending}
          onClick={() => {
            setError(null);
            newLink.mutate(undefined, { onError: () => setError("That didn't work. Try again.") });
          }}
        >
          Get a new link
        </button>
        <button
          type="button"
          className="font-semibold text-muted underline-offset-3 hover:text-ink hover:underline"
          onClick={() => save({ enabled: false })}
        >
          Turn off sharing
        </button>
      </div>
      <p className="text-caption text-muted">
        A new link stops the old one working, for anyone you&apos;ve already sent it to.
      </p>
      {error && (
        <p role="alert" className="text-body-s text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function ShareForm({
  state,
  saving,
  onSave,
}: {
  state: PublicProfileSettings;
  saving: boolean;
  onSave: (changes: PublicProfileChanges) => void;
}) {
  const ids = { headline: useId(), about: useId(), email: useId(), phone: useId() };
  const [headline, setHeadline] = useState(state.headline);
  const [about, setAbout] = useState(state.about);
  const [sections, setSections] = useState<ProfileSection[]>(state.sections);
  const [showEmail, setShowEmail] = useState(state.show_email);
  const [showPhone, setShowPhone] = useState(state.show_phone);

  const toggle = (key: ProfileSection, on: boolean) =>
    setSections((current) => (on ? [...current, key] : current.filter((value) => value !== key)));

  return (
    <form
      noValidate
      className="space-y-4 rounded-r-md bg-sunken p-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({
          headline: headline.trim(),
          about: about.trim(),
          sections,
          show_email: showEmail,
          show_phone: showPhone,
        });
      }}
    >
      <Field>
        <FieldLabel htmlFor={ids.headline}>Headline</FieldLabel>
        <Input
          id={ids.headline}
          value={headline}
          maxLength={140}
          placeholder={state.suggested_headline || "e.g. ICU nurse moving to Germany"}
          onChange={(event) => setHeadline(event.target.value)}
        />
        {state.suggested_headline && (
          <FieldDescription>Left empty, it shows your occupation.</FieldDescription>
        )}
      </Field>
      <Field>
        <FieldLabel htmlFor={ids.about}>About</FieldLabel>
        <Textarea
          id={ids.about}
          value={about}
          maxLength={1200}
          rows={4}
          placeholder="A few lines about you and the move you're planning."
          onChange={(event) => setAbout(event.target.value)}
        />
      </Field>
      <fieldset>
        <legend className="text-body-s font-semibold text-ink">Sections</legend>
        <div className="mt-2 grid gap-2">
          {PROFILE_SECTIONS.map((section) => {
            const id = `${ids.about}-${section.key}`;
            return (
              <Field key={section.key} orientation="horizontal">
                <Checkbox
                  id={id}
                  checked={sections.includes(section.key)}
                  onCheckedChange={(checked) => toggle(section.key, checked === true)}
                />
                <FieldLabel htmlFor={id} className="text-body-s font-normal">
                  {section.label}
                </FieldLabel>
              </Field>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-body-s font-semibold text-ink">Contact details</legend>
        <div className="mt-2 grid gap-2">
          <Field orientation="horizontal">
            <Checkbox
              id={ids.email}
              checked={showEmail}
              onCheckedChange={(checked) => setShowEmail(checked === true)}
            />
            <FieldLabel htmlFor={ids.email} className="text-body-s font-normal">
              Show my email
            </FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Checkbox
              id={ids.phone}
              checked={showPhone}
              disabled={!state.has_verified_phone}
              onCheckedChange={(checked) => setShowPhone(checked === true)}
            />
            <FieldLabel htmlFor={ids.phone} className="text-body-s font-normal">
              Show my phone number
              {!state.has_verified_phone && (
                <span className="text-muted"> (add and verify a number first)</span>
              )}
            </FieldLabel>
          </Field>
        </div>
      </fieldset>
      <Button type="submit" size="sm" loading={saving}>
        Save
      </Button>
    </form>
  );
}
