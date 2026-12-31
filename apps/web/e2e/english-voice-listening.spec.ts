import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("English voice dialogues route renders accessible gated view for guests", async ({ page }) => {
  await page.goto("/courses/english/dialogues", { waitUntil: "domcontentloaded" });
  await expect(page.locator("h1")).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  const blocking = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious",
  );
  expect(blocking).toEqual([]);
});
