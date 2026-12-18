"use client";

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { PasswordInput } from "@/components/shadcn/ui/password-input";
import { TextLink } from "@/components/ai";
import { AuthFrame } from "@/components/ai/auth/AuthFrame";
import { ApiError } from "@/lib/api";
import { login } from "@/lib/auth/client";
import { useSession } from "@/lib/auth/SessionProvider";
import { safeNext } from "@/lib/safe-next";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      await refresh();
      // Read at submit time, not with useSearchParams: the page stays static.
      router.push(safeNext(new URLSearchParams(window.location.search).get("next")));
    } catch (err) {
      // The API returns one message for both wrong-password and no-such-account,
      // deliberately — the form must not confirm which addresses are registered.
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      title="Sign in"
      lead="Continue with your applications."
      brandName="Nasuru"
      brandHref="/"
      footer={
        <>
          <p>
            <TextLink href="/forgot-password">Forgotten your password?</TextLink>
          </p>
          <p>
            New here? <TextLink href="/signup">Create an account</TextLink>
          </p>
        </>
      }
    >
      <form noValidate onSubmit={submit} className="space-y-5">
        {error && <ErrorToast title={error} />}
        <Field>
          <FieldLabel>Email address</FieldLabel>
          <Input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>Password</FieldLabel>
          <PasswordInput
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Sign in
        </Button>
      </form>
    </AuthFrame>
  );
}
