import { describe, expect, it } from "vitest";
import { phoneToE164Input } from "./phone";

describe("phone numbers", () => {
  it("drops the local trunk zero after the dial code", () => {
    expect(phoneToE164Input({ dialCode: "+234", number: "0803 123 4567" })).toBe("+2348031234567");
    expect(phoneToE164Input({ dialCode: "+44", number: "7911-123-456" })).toBe("+447911123456");
  });
});
