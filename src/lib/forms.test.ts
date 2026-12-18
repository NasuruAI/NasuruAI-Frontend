import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { ApiError } from "@/lib/api";
import { applyServerErrors, rules, useZodForm } from "@/lib/forms";

const schema = z.object({ email: rules.email, password: rules.newPassword });

function setup() {
  return renderHook(() => useZodForm(schema, { email: "", password: "" })).result;
}

describe("rules", () => {
  it("required trims before checking", () => {
    const required = rules.required("Fill this in.");
    expect(required.safeParse("  ").error?.issues[0].message).toBe("Fill this in.");
    expect(required.parse("  hi ")).toBe("hi");
  });

  it("email tells a blank apart from a malformed address", () => {
    expect(rules.email.safeParse("").error?.issues[0].message).toBe("Enter your email address.");
    expect(rules.email.safeParse("nope").error?.issues[0].message).toMatch(/name@example\.com/);
    expect(rules.email.parse(" a@b.co ")).toBe("a@b.co");
  });

  it("newPassword wants at least 10 characters", () => {
    expect(rules.newPassword.safeParse("short").success).toBe(false);
    expect(rules.newPassword.safeParse("long enough!").success).toBe(true);
  });
});

describe("useZodForm", () => {
  it("validates through the schema on submit", async () => {
    const form = setup();
    await act(() => form.current.trigger());
    expect(form.current.getFieldState("email").error?.message).toBe("Enter your email address.");
    expect(form.current.getFieldState("password").error?.message).toBe(
      "Use at least 10 characters.",
    );
  });
});

describe("applyServerErrors", () => {
  it("puts the API's messages on matching fields, honouring aliases", () => {
    const form = setup();
    const error = new ApiError("Bad", 400, {
      email: ["That address is taken."],
      new_password: ["Too common."],
    });
    let shown = false;
    act(() => {
      shown = applyServerErrors(form.current, error, { new_password: "password" });
    });
    expect(shown).toBe(true);
    expect(form.current.getFieldState("email").error).toMatchObject({
      type: "server",
      message: "That address is taken.",
    });
    expect(form.current.getFieldState("password").error?.message).toBe("Too common.");
  });

  it("reports false when nothing matches, so the caller shows it another way", () => {
    const form = setup();
    expect(applyServerErrors(form.current, new ApiError("Bad", 400, { other: ["x"] }))).toBe(false);
    expect(applyServerErrors(form.current, new Error("network"))).toBe(false);
  });
});
