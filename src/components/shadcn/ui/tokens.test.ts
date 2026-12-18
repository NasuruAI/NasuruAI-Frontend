import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * shadcn is Nasuru's one component system, and every file here must speak the
 * Nasuru token vocabulary. `npx shadcn add` drops in upstream code that breaks
 * it in two ways this test catches:
 *
 * - `dark:` variants. Our tokens flip underneath for dark mode, so a `dark:`
 *   class is a second, unchecked colour that the contrast gate never sees.
 * - shadcn's `accent` / `muted` *background* roles. In this project `accent` is
 *   the brand red and `muted` is a text colour, so upstream `hover:bg-accent`
 *   hovers red and `bg-muted` paints text-grey. Use `secondary` (our sunken
 *   surface) for those roles instead.
 * - raw `black`/`white` colours, which skip both the theme flip and the gate.
 *
 * - focus rings (`focus-visible:ring-*`, `ring-offset-*`, `ring-ring`). Focus
 *   is one global `:focus-visible` outline (globals.css), so keyboard users see
 *   the same cue everywhere; a ring is a second, differently coloured one.
 *
 * `text-muted`, `text-muted-foreground` and `bg-accent-soft`/`-hover` are fine:
 * they mean the same thing in both vocabularies.
 */
const dir = dirname(fileURLToPath(import.meta.url));
// bg-black/white and text-black/white are raw colours: they skip the theme flip
// and the contrast gate. Use a token (bg-scrim, text-destructive-foreground…).
const FORBIDDEN_BASES = new Set([
  "bg-accent",
  "bg-muted",
  "text-accent-foreground",
  "bg-black",
  "bg-white",
  "text-black",
  "text-white",
]);

function isFocusRing(token: string, base: string): boolean {
  const focused = /(^|:)(focus|focus-visible|focus-within):/.test(token);
  return (
    (focused && base.startsWith("ring")) ||
    base.startsWith("ring-offset") ||
    base === "ring-ring" ||
    base === "ring-sidebar-ring"
  );
}

function violations(source: string): string[] {
  const found: string[] = [];
  for (const token of source.split(/[\s"'`{}(),]+/)) {
    if (token.includes("dark:")) {
      found.push(token);
      continue;
    }
    const base = token.slice(token.lastIndexOf(":") + 1).split("/")[0];
    if (FORBIDDEN_BASES.has(base)) found.push(token);
    else if (isFocusRing(token, base)) found.push(token);
  }
  return found;
}

describe("shadcn components use Nasuru tokens", () => {
  const files = readdirSync(dir).filter((name) => name.endsWith(".tsx"));

  it("finds the component files", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)(
    "%s has no dark: variants, colliding accent/muted roles or focus rings",
    (name) => {
      expect(violations(readFileSync(join(dir, name), "utf-8"))).toEqual([]);
    },
  );
});
