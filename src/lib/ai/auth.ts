"use client";

/**
 * Nasuru AI sign-up and sign-in (web-build F4, US-001).
 *
 * Phone first: one code, sent on WhatsApp (SMS as the fallback), both signs
 * up a new number and signs in an existing one, and nothing before a correct
 * code says which. Email and password stay
 * for people who prefer them.
 */

import { api, ApiError } from "@/lib/api";
import { authFetch } from "@/lib/auth/client";
import { setTokens, type SessionUser } from "@/lib/auth/store";

export type Channel = "sms" | "whatsapp";

export type CodeSent = {
  channel: Channel;
  expires_at: string;
  /** When a new code may be asked for, on any of `channels`. */
  resend_available_at?: string;
  /** The channels that can deliver a code, first choice (WhatsApp) first. */
  channels?: Channel[];
  /** Deprecated: the old name of `resend_available_at`. */
  whatsapp_available_at: string;
};

/** When a new code may be asked for. */
export function resendAt(sent: CodeSent): number {
  return new Date(sent.resend_available_at ?? sent.whatsapp_available_at).getTime();
}

/** The channels a new code can come on, first choice first. */
export function channelsFor(sent: CodeSent): Channel[] {
  return sent.channels?.length ? sent.channels : [sent.channel];
}

export type SignedIn = { user: SessionUser; created: boolean };

type TokenResponse = { user: SessionUser; tokens: { access: string; refresh: string } };

/** Ask for a code. Without a channel the API picks the first choice: WhatsApp. */
export function requestPhoneCode(phone: string, channel?: Channel) {
  return api.post<CodeSent>("/api/auth/phone/code/", channel ? { phone, channel } : { phone });
}

export async function verifyPhoneCode(input: {
  phone: string;
  code: string;
  accept_terms?: boolean;
  first_name?: string;
  last_name?: string;
}): Promise<SignedIn> {
  const response = await api.post<TokenResponse & { created: boolean }>(
    "/api/auth/phone/verify/",
    input,
  );
  setTokens(response.tokens);
  return { user: response.user, created: response.created };
}

/**
 * Make a verified number the signed-in account's (accounts made with an email
 * before phone sign-in). The code comes from `requestPhoneCode` as usual.
 */
export function addPhoneToAccount(input: {
  phone: string;
  code: string;
  whatsapp_updates?: boolean;
}) {
  return authFetch<SessionUser>("/api/auth/me/phone/", {
    method: "POST",
    body: input,
  });
}

export async function emailSignIn(input: {
  email: string;
  password: string;
  otp?: string;
}): Promise<SignedIn> {
  const response = await api.post<TokenResponse>("/api/auth/login/", input);
  setTokens(response.tokens);
  return { user: response.user, created: false };
}

export async function emailSignUp(input: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  accept_terms: boolean;
}): Promise<SignedIn> {
  const response = await api.post<TokenResponse>("/api/auth/signup/", input);
  setTokens(response.tokens);
  return { user: response.user, created: true };
}

/** When a refused request may be tried again (`retry_at` on 429s), if the API said. */
export function retryAt(error: unknown): Date | null {
  if (!(error instanceof ApiError)) return null;
  const raw = error.fieldErrors.retry_at?.[0];
  const at = raw ? new Date(raw) : null;
  return at && !Number.isNaN(at.getTime()) ? at : null;
}

/** "0:42", "12:05": time left, for a countdown. */
export function formatWait(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** "+234 803 123 4567" for a Nigerian number, the input as typed otherwise. */
export function displayPhone(e164: string): string {
  const match = /^\+234(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return match ? `+234 ${match[1]} ${match[2]} ${match[3]}` : e164;
}

/** Where a new account goes first, and where a returning one lands. */
export const AFTER_SIGN_UP = "/ai/start";
export const AFTER_SIGN_IN = "/ai/dashboard";
