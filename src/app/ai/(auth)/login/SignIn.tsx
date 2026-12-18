"use client";

import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/ui/toggle-group";
import { TextLink } from "@/components/ai";
import { AuthFrame } from "@/components/ai/auth/AuthFrame";
import { EmailSignIn } from "@/components/ai/auth/EmailForms";
import { PhoneFlow } from "@/components/ai/auth/PhoneFlow";
import { useRedirectIfSignedIn, useSignedIn } from "@/components/ai/auth/useSignedIn";

export function SignIn() {
  useRedirectIfSignedIn();
  const onSignedIn = useSignedIn();
  const [method, setMethod] = useState<"phone" | "email">("phone");

  return (
    <AuthFrame
      title="Sign in"
      lead="Pick up your plan where you left it."
      footer={
        <p>
          New to Nasuru AI? <TextLink href="/ai/signup">Create an account</TextLink>
        </p>
      }
    >
      <ToggleGroup
        type="single"
        spacing={1}
        aria-label="Sign in with"
        value={method}
        // A sign-in method must always be chosen: ignore un-pressing the active one.
        onValueChange={(value) => value && setMethod(value as "phone" | "email")}
        className="inline-flex rounded-r-md border border-field-line bg-sunken p-0.5 mb-6 flex w-full"
      >
        <ToggleGroupItem
          value="phone"
          className="h-9 rounded-r-sm px-3 text-body-s font-semibold text-muted hover:bg-transparent hover:text-ink data-[state=on]:bg-surface data-[state=on]:text-ink data-[state=on]:shadow-e1 flex-1"
        >
          Phone
        </ToggleGroupItem>
        <ToggleGroupItem
          value="email"
          className="h-9 rounded-r-sm px-3 text-body-s font-semibold text-muted hover:bg-transparent hover:text-ink data-[state=on]:bg-surface data-[state=on]:text-ink data-[state=on]:shadow-e1 flex-1"
        >
          Email
        </ToggleGroupItem>
      </ToggleGroup>
      {method === "phone" ? (
        <PhoneFlow onSignedIn={onSignedIn} />
      ) : (
        <EmailSignIn onSignedIn={onSignedIn} />
      )}
    </AuthFrame>
  );
}
