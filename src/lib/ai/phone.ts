/** Country dialling codes offered beside a phone number. Nigeria first. */
export const DIAL_CODES = [
  { code: "+234", country: "NG", name: "Nigeria" },
  { code: "+233", country: "GH", name: "Ghana" },
  { code: "+254", country: "KE", name: "Kenya" },
  { code: "+44", country: "GB", name: "United Kingdom" },
  { code: "+1", country: "US", name: "United States or Canada" },
  { code: "+49", country: "DE", name: "Germany" },
  { code: "+353", country: "IE", name: "Ireland" },
  { code: "+31", country: "NL", name: "Netherlands" },
  { code: "+41", country: "CH", name: "Switzerland" },
] as const;

export type PhoneValue = { dialCode: string; number: string };

/** The number as the API wants it: dial code plus digits, spaces removed. */
export function phoneToE164Input({ dialCode, number }: PhoneValue): string {
  const digits = number.replace(/[^\d]/g, "");
  // "0803…" typed after +234 is the local form: the leading 0 is a trunk prefix.
  return `${dialCode}${digits.replace(/^0+/, "")}`;
}
