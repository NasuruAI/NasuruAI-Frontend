import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("keeps a text colour next to a type-scale size", () => {
    expect(cn("text-primary-foreground", "text-body-s")).toBe(
      "text-primary-foreground text-body-s",
    );
    expect(cn("text-on-accent", "text-h3")).toBe("text-on-accent text-h3");
  });

  it("still lets a later size or colour win", () => {
    expect(cn("text-body", "text-body-s")).toBe("text-body-s");
    expect(cn("text-ink", "text-muted")).toBe("text-muted");
  });
});
