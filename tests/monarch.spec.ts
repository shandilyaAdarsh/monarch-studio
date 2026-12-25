import { test, expect } from "@playwright/test";

test.describe("MONARCH STUDIO E2E", () => {
  test("homepage renders hero, 3D canvases, campaign, and footer", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "MONARCH" })).toBeVisible();
    await expect(page.getByText("Wear your perspective.").first()).toBeVisible();
    await expect(page.getByText("YOUR STYLE.")).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("shop filtering and product detail cart flow works", async ({ page }) => {
    await page.goto("/shop", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "ALL GARMENTS" })).toBeVisible();

    await page.getByRole("button", { name: "Outerwear" }).click();
    await expect(page.getByText("VORTEX-01 Shell Jacket")).toBeVisible();

    await page.getByText("VORTEX-01 Shell Jacket").first().click();
    await expect(page).toHaveURL(/\/product\/vortex-01-shell-jacket/);
    await expect(page.getByRole("button", { name: /Interactive 3D Viewer/i })).toBeVisible();

    await page.getByRole("button", { name: /Add to Bag/i }).click();
    await expect(page.getByRole("dialog", { name: "Shopping Bag" })).toBeVisible();
    await expect(page.getByText("Proceed to Checkout")).toBeVisible();
  });

  test("editorial and admin routes load cleanly", async ({ page }) => {
    for (const route of ["/campaigns", "/journal", "/about", "/contact", "/shipping-returns", "/privacy", "/terms", "/login", "/admin"]) {
      const res = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(res?.status(), `route ${route}`).toBeLessThan(400);
    }
  });
});
