import { expect, test, type Page } from "@playwright/test";

async function goToResults(
  page: Page,
  sample: "Stomach burning" | "Itchy rash" = "Stomach burning",
  area = "Marathahalli",
) {
  await page.goto("/intake");
  await page.getByRole("button", { name: sample }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByRole("heading", { name: "Which part of Bengaluru?" }),
  ).toBeVisible();
  await page.getByLabel("Area or neighbourhood").fill(area);
  await page.getByRole("button", { name: "See clinics" }).click();
  await expect(page.locator("article[data-clinic-id]")).toHaveCount(3, {
    timeout: 10_000,
  });
}

async function activeText(page: Page): Promise<string> {
  return page.evaluate(
    () => (document.activeElement?.textContent ?? "").trim(),
  );
}

async function tabUntil(
  page: Page,
  predicate: (text: string) => boolean,
  max = 30,
) {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press("Tab");
    const text = await activeText(page);
    if (predicate(text)) return text;
  }
  throw new Error("Could not reach the target with the keyboard.");
}

test("acceptance 1: symptom to three clinics in under two seconds", async ({
  page,
}) => {
  await page.goto("/intake");
  await page
    .getByLabel("What's bothering you? One line is enough.")
    .fill("stomach burning after eating 4 days");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Area or neighbourhood").fill("Marathahalli");

  const started = Date.now();
  await page.getByRole("button", { name: "See clinics" }).click();
  await expect(page.locator("article[data-clinic-id]")).toHaveCount(3, {
    timeout: 10_000,
  });
  const elapsed = Date.now() - started;

  expect(elapsed).toBeLessThan(2000);
  await expect(
    page.getByRole("heading", { name: "3 clinics near Marathahalli" }),
  ).toBeVisible();
  await expect(page.getByText("Gastroenterologist").first()).toBeVisible();
});

test("acceptance 2: emergency replaces the entire flow with 108 only", async ({
  page,
}) => {
  await page.goto("/intake?demo=emergency");
  await expect(
    page.getByRole("heading", { name: "This could be an emergency." }),
  ).toBeVisible({ timeout: 10_000 });
  await expect(page.locator("article[data-clinic-id]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Book / })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Call 108" })).toHaveAttribute(
    "href",
    "tel:108",
  );
  await expect(page.getByText("This could be an emergency.")).toHaveCount(1);
});

test("acceptance 3: a two-review clinic says only two reviews mention this", async ({
  page,
}) => {
  await goToResults(page, "Itchy rash");
  const aster = page.locator('article[data-clinic-id="cl_aster"]');
  await expect(aster).toBeVisible();
  await expect(
    aster.getByText("Only 2 reviews mention this."),
  ).toBeVisible();

  await page.goto("/c/aster-skin-studio");
  await expect(
    page.getByRole("heading", {
      name: "What patients with similar complaints said",
    }),
  ).toBeVisible();
  await expect(page.getByText("Only 2 reviews mention this.")).toBeVisible();
});

test("acceptance 4: booking appears in the console and confirms", async ({
  page,
}) => {
  await goToResults(page);
  await page.getByRole("button", { name: /^Book / }).first().click();
  await page.getByLabel("Your name").fill("Test Patient");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText(/Request sent to/)).toBeVisible({
    timeout: 10_000,
  });

  await page.getByRole("link", { name: "See it in the clinic console" }).click();
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Inbox" })).toBeVisible({
    timeout: 10_000,
  });

  const card = page.locator("article").filter({ hasText: "Test Patient" }).first();
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: "Confirm" }).click();
  await expect(card.getByText("Confirmed")).toBeVisible();
  await expect(page.locator("[data-sonner-toast]")).toContainText(
    "Patient notified",
  );
});

test("acceptance 5: every screen fits 390px without horizontal scroll", async ({
  page,
}) => {
  const assertNoOverflow = async (label: string) => {
    const dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(
      dimensions.scrollWidth,
      `${label} scrolls horizontally at 390px`,
    ).toBeLessThanOrEqual(dimensions.clientWidth);
  };

  await page.goto("/");
  await assertNoOverflow("landing");
  await page.goto("/intake");
  await assertNoOverflow("intake");
  await page.goto("/privacy");
  await assertNoOverflow("privacy");
  await page.goto("/c/sunrise-gastro-general");
  await assertNoOverflow("public clinic");
  await page.goto("/clinic");
  await assertNoOverflow("clinic login");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Inbox" })).toBeVisible();
  await assertNoOverflow("clinic console");
});

test("acceptance 7: keyboard-only intake with visible focus", async ({
  page,
}) => {
  await page.goto("/intake");

  for (let i = 0; i < 4; i += 1) await page.keyboard.press("Tab");
  const textarea = page.getByLabel("What's bothering you? One line is enough.");
  await expect(textarea).toBeFocused();
  const textareaRing = await textarea.evaluate((element) => {
    const style = getComputedStyle(element);
    return { outline: style.outlineStyle, ring: style.boxShadow };
  });
  expect(textareaRing.outline !== "none" || textareaRing.ring !== "none").toBe(
    true,
  );

  await page.keyboard.type("stomach burning after eating 4 days");
  for (let i = 0; i < 4; i += 1) await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Continue" })).toBeFocused();
  const buttonOutline = await page
    .getByRole("button", { name: "Continue" })
    .evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(buttonOutline).toBe("solid");
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("heading", { name: "Which part of Bengaluru?" }),
  ).toBeVisible();
  await page.waitForTimeout(150);
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Area or neighbourhood")).toBeFocused();
  await page.keyboard.type("Marathahalli");
  await tabUntil(page, (text) => text.includes("See clinics"));
  await page.keyboard.press("Enter");

  await expect(page.locator("article[data-clinic-id]")).toHaveCount(3, {
    timeout: 10_000,
  });
  await tabUntil(page, (text) => text.startsWith("Book"), 40);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();

  for (let i = 0; i < 15; i += 1) {
    await page.keyboard.press("Tab");
    const type = await page.evaluate(
      () => (document.activeElement as HTMLInputElement | null)?.type,
    );
    if (type === "checkbox") break;
  }
  await page.keyboard.press("Space");
  await tabUntil(page, (text) => text === "Send request", 10);
  await page.keyboard.press("Enter");

  await expect(page.getByText(/Request sent to/)).toBeVisible({
    timeout: 10_000,
  });
});

test("geolocation denial is explained, not broken", async ({ page }) => {
  await page.goto("/intake");
  await page.getByRole("button", { name: "Stomach burning" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Use my location" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Location permission is off. Type your area instead.",
    { timeout: 10_000 },
  );
});
