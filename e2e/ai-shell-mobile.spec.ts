import { test, expect, type Page } from "@playwright/test";

/**
 * The signed-in app frame on small phones. The top bar once held the full
 * brand, the country name, search, theme, notifications and the avatar in a
 * row that needed ~530px, so every /ai page scrolled sideways and phones
 * zoomed out to fit it. This pins the frame to the viewport at the narrowest
 * widths we support, with every control still on screen.
 *
 * The API is stubbed: the frame needs only a session and a destination.
 */
const API = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:8010";

async function signIn(page: Page, origin: string) {
  const cors = {
    "access-control-allow-origin": origin,
    "access-control-allow-headers": "*",
    "access-control-allow-methods": "*",
    "access-control-allow-credentials": "true",
  };
  await page.addInitScript(() => {
    localStorage.setItem("nasuru.access", "e2e");
    localStorage.setItem("nasuru.refresh", "e2e");
    localStorage.setItem("nasuru:welcome-tour:v1:u1", "done");
  });
  await page.route(`${API}/**`, (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const url = request.url();
    if (url.includes("/api/auth/me/")) {
      return route.fulfill({
        headers: cors,
        json: {
          user: {
            id: "u1",
            email: "ada@example.com",
            first_name: "Ada",
            last_name: "Obi",
            full_name: "Ada Obi",
            role: "student",
            email_verified_at: "2026-01-01T00:00:00Z",
          },
        },
      });
    }
    if (url.endsWith("/me/destination/")) {
      return route.fulfill({ headers: cors, json: { active: { country: "DE" } } });
    }
    return route.fulfill({ status: 404, headers: cors, json: { detail: "Not stubbed." } });
  });
}

for (const width of [320, 360, 390]) {
  test(`the app frame fits a ${width}px phone`, async ({ page, baseURL }) => {
    await page.setViewportSize({ width, height: 800 });
    await signIn(page, new URL(baseURL!).origin);
    await page.goto("/ai/plan");

    const header = page.locator("header").first();
    await expect(page.getByRole("button", { name: "Account menu" })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, "the page scrolls sideways").toBeLessThanOrEqual(1);
    expect(
      await header.evaluate((el) => el.scrollWidth - el.clientWidth),
      "the top bar is wider than the screen",
    ).toBeLessThanOrEqual(1);

    // Every control is fully on screen, not clipped or pushed off the edge.
    for (const name of [/Germany/, "Search", /Notifications/, "Account menu"]) {
      const box = await header.getByRole("button", { name }).first().boundingBox();
      expect(box, `${name} is rendered`).not.toBeNull();
      expect(box!.x + box!.width, `${name} fits`).toBeLessThanOrEqual(width);
    }

    // The theme switch moved into the account menu on phones.
    await page.getByRole("button", { name: "Account menu" }).click();
    await expect(page.getByRole("menuitem", { name: /Dark mode|Light mode/ })).toBeVisible();
  });
}
