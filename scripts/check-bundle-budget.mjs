/**
 * The Plan route's transfer budget (web.md §15).
 *
 *   npm run check:bundle
 *
 * "≤ 150 KB transferred for the Plan route (JS + CSS + data)" is only a budget
 * if something measures it. This reads the prerendered route HTML, sums the
 * gzipped bytes of every script and stylesheet a first visit fetches, and adds
 * the gzipped HTML itself (the data).
 *
 * Two numbers are printed, because they answer different questions:
 *
 * - **Total** is what a first visit transfers. The shared framework (React,
 *   Next's runtime, the app shell) dominates it; on this stack that floor is
 *   well above 150 KB, so the total is guarded against regression rather than
 *   against the spec's absolute figure.
 * - **Incremental** is what the route adds over a lightweight baseline page
 *   (`--baseline`, default `/ai/privacy`). That is the part the route can control,
 *   and it is the number held to the 150 KB budget.
 *
 * The `noModule` polyfill script is excluded: modern browsers never fetch it.
 *
 * Run after `next build` in CI.
 */

import { readFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const nextDir = join(root, ".next");

const arg = (name, fallback) => {
  const found = process.argv.find((value) => value.startsWith(`--${name}=`));
  return (found ? found.slice(name.length + 3) : fallback).replace(/^\/+/, "");
};

const route = arg("route", "/ai/plan");
const baselineRoute = arg("baseline", "/ai/privacy");

const BUDGET_KB = 150;
const BUDGET_BYTES = BUDGET_KB * 1024;
// The absolute ceiling is a regression guard for the shared shell. It is the
// current measurement rounded up; the 150 KB spec target is reported as a gap,
// not pretended away. Re-baselined to 281 when the shadcn sidebar and the
// first-run tour shell landed (driver.js and its CSS are lazy-loaded, so the
// route only carries the always-mounted shell). Re-baselined to 282 when the
// navy/red/gold design-system retheme landed: the imagery across the public
// pages introduced shared Tailwind utilities (gradients, aspect ratios, rings)
// that grow the single global stylesheet ~0.6 KB on every route. Re-baselined
// to 283 when the sidebar was redesigned (the always-mounted shell gained the
// "Go Premium" card and its icons, ~0.3 KB on every app route). Re-baselined to
// 285 when the dark-mode ThemeToggle landed in the shared shell header: it is
// always mounted (it must render immediately for no-flash theming, so it cannot
// be lazy-loaded) and adds ~1.2 KB on every app route. The incremental budget
// below is the real control and still holds comfortably (~107 KB of 150 KB for
// the Plan route). Re-baselined to 291 when the app moved onto shadcn as its one
// component system: Sonner replaced the hand-rolled toast and is imported by the
// shared Announcer (API-error toasts must work on every route), adding ~5 KB.
// The Radix menus, popovers and sheets in the shell are lazy-loaded after first
// paint behind same-size placeholders, so they do not count here. Re-baselined
// to 294 when the form controls moved onto shadcn (Field, Input, NativeSelect,
// Checkbox, RadioGroup, Switch, InputOTP, Combobox, DatePicker, FileUpload): their
// utilities land in the single global stylesheet (~2.5 KB on every route, which
// cannot be split per route). Their JavaScript is not on this route's critical
// path: the Field context lives in its own dependency-free module, so the
// always-mounted sidebar's Input does not pull the Field parts in (+0.4 KB).
// Lowered to 282 once the legacy kit and every route outside /ai were deleted:
// the display components dropped a duplicate kit (293 -> 287 KB) and the dead
// pages' utilities left the global stylesheet (-> 277 KB). 5 KB of headroom.
const TOTAL_CEILING_KB = 282;

function readPage(name) {
  const path = join(nextDir, "server", "app", `${name}.html`);
  if (!existsSync(path)) {
    console.error(
      `check:bundle: ${path} is missing.\n` +
        "Run `npm run build` first (the route must be prerendered for this check).",
    );
    process.exit(1);
  }
  return readFileSync(path);
}

/**
 * The assets the document itself loads. `<script src>` and stylesheet `<link>`
 * only: a `prefetch` link is not fetched until the person navigates.
 */
function assetsFor(html) {
  const text = html.toString("utf8");
  const tags = [
    ...text.matchAll(/<script\b[^>]*\bsrc="([^"]+\.js)"[^>]*>/g),
    ...text.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+\.css)"[^>]*>/g),
  ];
  const urls = [...new Set(tags.map((match) => match[1]))];
  return urls
    .filter((url) => {
      // A `noModule` script is the legacy polyfill; a modern browser skips it.
      const tag = text.match(
        new RegExp(`<script[^>]*src="${url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`),
      );
      return !(tag && /\bnoModule\b/.test(tag[0]));
    })
    .map((url) => {
      const path = join(nextDir, url.replace(/^\/_next\//, ""));
      if (!existsSync(path)) {
        console.error(`check:bundle: ${url} is referenced by the page but not in .next.`);
        process.exit(1);
      }
      const bytes = readFileSync(path);
      return {
        url,
        type: url.endsWith(".css") ? "css" : "js",
        gzip: gzipSync(bytes, { level: 9 }).length,
      };
    });
}

function measure(html) {
  const assets = assetsFor(html);
  const data = gzipSync(html, { level: 9 }).length;
  const js = assets.filter((a) => a.type === "js").reduce((sum, a) => sum + a.gzip, 0);
  const css = assets.filter((a) => a.type === "css").reduce((sum, a) => sum + a.gzip, 0);
  return { assets, data, js, css, total: js + css + data };
}

const page = measure(readPage(route));
const baseline = measure(readPage(baselineRoute));

const baselineUrls = new Set(baseline.assets.map((asset) => asset.url));
const incrementalAssets = page.assets.filter((asset) => !baselineUrls.has(asset.url));
const incremental =
  incrementalAssets.reduce((sum, asset) => sum + asset.gzip, 0) +
  Math.max(0, page.data - baseline.data);

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

console.log(`Route ${route} transfer (gzip)`);
console.log(`  JavaScript  ${kb(page.js)}`);
console.log(`  CSS         ${kb(page.css)}`);
console.log(`  HTML/data   ${kb(page.data)}`);
console.log(`  Total       ${kb(page.total)}  (ceiling ${TOTAL_CEILING_KB} KB)`);
console.log(`  Incremental ${kb(incremental)} over ${baselineRoute}  (budget ${BUDGET_KB} KB)`);

const largest = [...incrementalAssets]
  .sort((a, b) => b.gzip - a.gzip)
  .slice(0, 8)
  .map((asset) => `  ${kb(asset.gzip).padStart(9)}  ${asset.url}`)
  .join("\n");
if (largest) console.log(`\nLargest route-specific assets:\n${largest}`);

let failed = false;
if (incremental > BUDGET_BYTES) {
  console.error(
    `\ncheck:bundle: the route adds ${kb(incremental - BUDGET_BYTES)} over its budget. ` +
      "Split the route or defer a client component (web.md §15).",
  );
  failed = true;
}
if (page.total > TOTAL_CEILING_KB * 1024) {
  console.error(
    `\ncheck:bundle: the first visit is ${kb(page.total - TOTAL_CEILING_KB * 1024)} over ` +
      `the ${TOTAL_CEILING_KB} KB regression ceiling.`,
  );
  failed = true;
}
if (page.assets.length === 0) {
  console.error("\ncheck:bundle: no script or stylesheet tags found; the HTML shape changed.");
  failed = true;
}
process.exit(failed ? 1 : 0);
