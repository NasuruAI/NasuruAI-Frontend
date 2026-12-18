import "@testing-library/jest-dom/vitest";
import { act } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach } from "vitest";

/**
 * jsdom implements neither of these, and both are load-bearing in this app:
 * `matchMedia` gates every reduced-motion check, and `requestAnimationFrame`
 * is how the form engine defers focus onto its error summary.
 */
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

if (!window.requestAnimationFrame) {
  window.requestAnimationFrame = ((callback: FrameRequestCallback) =>
    setTimeout(() => callback(0), 0) as unknown as number) as typeof window.requestAnimationFrame;
}

// jsdom has no layout engine, so this is a no-op that stops the form engine
// throwing when it brings an invalid field into view.
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

/**
 * Radix (the primitives under every shadcn component) measures and captures
 * pointers with APIs jsdom lacks: ResizeObserver for popper sizing, and
 * pointer capture for Select's trigger. No-ops are enough — layout and real
 * pointer behaviour are the browser's, covered by e2e.
 */
if (!window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
}
// cmdk (under Combobox) scrolls the active option into view.
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}
// input-otp (under InputOTP) checks, on a timer, whether a password manager's
// badge sits over the field. jsdom has no layout, so nothing is ever there.
if (!document.elementFromPoint) {
  document.elementFromPoint = () => null;
}

/**
 * Sonner keeps its toasts in module state, outside any React tree, so a toast
 * from one test would otherwise still be "on screen" in the next.
 */
afterEach(() => {
  act(() => {
    toast.dismiss();
  });
});
