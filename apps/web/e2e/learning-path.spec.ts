import { expect, test } from "@playwright/test";

const skip = process.env.SKIP_E2E === "1";

const LOCALES = [
  {
    code: "uk" as const,
    completeHeading: /Урок завершено/i,
    courseXp: /XP курсу/i,
    matchPairs: [
      ["Hello", "Привіт"],
      ["Bye", "Бувай"],
      ["Thanks", "Дякую"],
    ] as const,
  },
  {
    code: "en" as const,
    completeHeading: /Lesson complete/i,
    courseXp: /Course XP/i,
    matchPairs: [
      ["Hello", "Hello"],
      ["Bye", "Goodbye"],
      ["Thanks", "Thank you"],
    ] as const,
  },
];

test.describe("Core learning path (register -> lesson -> review)", () => {
  test.skip(skip, "SKIP_E2E=1");

  for (const loc of LOCALES) {
    test(`register -> complete lesson -> review (${loc.code})`, async ({ page }, testInfo) => {
      test.setTimeout(90_000);
      const ts = Date.now();
      const email = `e2e-path-${loc.code}-${testInfo.project.name}-${ts}@eduforge.test`;
      const password = "password123";
      const displayName = `Path${loc.code}${ts}`;

      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript((code: string) => {
        window.localStorage.setItem("eduforge_locale", code);
      }, loc.code);

      // 1. Register via UI
      await page.goto("/register");
      await expect(page.locator("html")).toHaveAttribute("lang", loc.code);
      await page.locator("input").nth(0).fill(displayName);
      await page.locator('input[type="email"]').fill(email);
      await page.locator('input[type="password"]').fill(password);
      await page.getByRole("button", { name: /Зареєструватися|Реєстрація|Sign up/i }).click();
      await page.waitForURL(/\/(learn|dashboard|courses)/, { timeout: 25_000 });

      const skipWizard = page.getByRole("button", { name: /Пропустити|Skip/i });
      if (await skipWizard.isVisible().catch(() => false)) {
        await skipWizard.click();
      }

      // Cookie-only auth check
      const legacyToken = await page.evaluate(() => localStorage.getItem("eduforge_token"));
      expect(legacyToken).toBeNull();
      const cookies = await page.context().cookies();
      expect(cookies.some((c) => c.name === "eduforge_session")).toBe(true);

      // 2. Open English Lesson 1
      await page.goto("/courses/english");
      const firstLesson = page.locator('a[href*="/courses/english/lessons/"]').first();
      await expect(firstLesson).toBeVisible({ timeout: 15_000 });
      await firstLesson.click();
      await page.waitForURL(/\/courses\/english\/lessons\//, { timeout: 30_000 });

      const clickCheck = async () => {
        const btn = page.getByRole("button", { name: /Перевірити|Check/i }).first();
        await expect(btn).toBeVisible({ timeout: 10_000 });
        await btn.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await btn.click({ force: true });
      };

      const clickContinue = async () => {
        const cont = page.getByRole("button", { name: /Далі|Continue/i }).first();
        await expect(cont).toBeVisible({ timeout: 10_000 });
        await cont.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await cont.click();
      };

      // Concept card before graded exercises (waitFor actually waits; isVisible ignores timeout)
      const gotIt = page.getByRole("button", { name: /Зрозуміло|Got it/i });
      await expect(gotIt).toBeVisible({ timeout: 15_000 });
      await gotIt.click();
      await expect(page.locator(".ef-celebrate")).toBeVisible({ timeout: 10_000 });
      await clickContinue();

      // Ex 1: mcq "Hello"
      await expect(page.locator('[role="radio"]', { hasText: "Hello" }).first()).toBeVisible({ timeout: 15_000 });
      await page.locator('[role="radio"]', { hasText: "Hello" }).first().click();
      await clickCheck();
      await expect(page.locator(".ef-celebrate")).toBeVisible();
      await clickContinue();

      // Ex 2: translate "доброго ранку"
      await expect(page.getByText(/Good morning/)).toBeVisible({ timeout: 10_000 });
      await page.locator("main input").first().fill("доброго ранку");
      await clickCheck();
      await expect(page.locator(".ef-celebrate")).toBeVisible();
      await clickContinue();

      // Ex 3: match 3 pairs
      await expect(page.locator('[aria-label="left"] button').first()).toBeVisible({
        timeout: 10_000,
      });
      for (const [l, r] of loc.matchPairs) {
        await page.locator('[aria-label="left"] button', { hasText: l }).click();
        await page.locator('[aria-label="right"] button', { hasText: r }).click();
      }
      await clickCheck();
      await expect(page.locator(".ef-celebrate")).toBeVisible();
      await clickContinue();

      // Ex 4: order_words "My name is Anna"
      await expect(page.locator('[aria-label="word pool"] button').first()).toBeVisible({
        timeout: 10_000,
      });
      for (const w of ["My", "name", "is", "Anna"]) {
        await page
          .locator('[aria-label="word pool"] button', {
            hasText: new RegExp(`(?:^|\\d+\\.\\s*)${w}$`),
          })
          .first()
          .click();
      }
      await clickCheck();
      await expect(page.locator(".ef-celebrate")).toBeVisible();
      await clickContinue();

      // Ex 5: listening "Good morning, nice to meet you"
      await expect(page.getByRole("button", { name: /Прослухати|Listen/i }).first()).toBeVisible({ timeout: 15_000 });
      await page.locator("main input").first().fill("Good morning, nice to meet you");
      await clickCheck();
      await expect(page.locator(".ef-celebrate")).toBeVisible();
      await clickContinue();

      // 3. Verify Lesson Complete screen in active locale
      await expect(
        page.getByRole("heading", { level: 1, name: loc.completeHeading }),
      ).toBeVisible({ timeout: 15_000 });
      await expect(page.getByText(loc.courseXp).first()).toBeVisible();

      // 4. Open /review and confirm it loads cleanly without error state
      await page.goto("/review");
      await expect(page.locator("main")).toBeVisible({ timeout: 15_000 });
      await expect(page.getByRole("heading").first()).toBeVisible({ timeout: 15_000 });
      await expect(page.locator("html")).toHaveAttribute("lang", loc.code);
    });
  }
});
