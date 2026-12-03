import { expect, test } from "@playwright/test";

/** Altcha needs JavaScript, so the form must offer a way out without it. */
test.describe("signup without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("offers the email fallback", async ({ page }) => {
    await page.goto("/");

    const fallback = page.locator(".signup-fallback");

    await expect(fallback).toBeVisible();
    await expect(fallback).toContainText("contact@alnah.me");
    await expect(page.locator('input[name="next"]')).toHaveValue("https://alnah.me/merci/");
  });
});

test("labels the captcha in French", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("altcha-widget")).toHaveAttribute(
    "strings",
    /Je ne suis pas un robot/
  );
});

test("hides the fallback when JavaScript runs", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".signup-fallback")).toBeHidden();
});

test("keeps the thank-you page out of the index and off subscriber data", async ({ page }) => {
  await page.goto("/merci/?email=reader@example.com");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Merci");
  await expect(page.locator("body")).not.toContainText("reader@example.com");
});
