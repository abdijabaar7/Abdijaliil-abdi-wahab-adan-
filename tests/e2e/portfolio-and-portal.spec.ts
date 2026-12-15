import { expect, test } from "@playwright/test";

test.describe("Dr. Abdijalil Portfolio & Clinical Portal E2E", () => {
  test("homepage renders, switches language EN -> SO, and toggles dark theme", async ({
    page,
  }) => {
    await page.goto("/en");
    await expect(
      page.getByRole("heading", { name: "Restoring Movement, Renewing Hope." }),
    ).toBeVisible();

    // Switch to Somali preserving route
    await page.getByRole("button", { name: "SO", exact: true }).click();
    await page.waitForURL("**/so");
    await expect(
      page.getByRole("heading", {
        name: "Soo Celinta Dhaqdhaqaaqa, Cusboonaysiinta Rajada.",
      }),
    ).toBeVisible();

    // Toggle dark theme
    await page.getByRole("button", { name: /Beddel habka/i }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("booking flow submits pending request and prevents double-booking", async ({
    page,
  }, testInfo) => {
    const suffix = String(Date.now()).slice(-2);
    const month = (Number(suffix) % 8) + 1;
    // Pick a day the clinic is open (closed on Fridays), distinct per project
    let dayNum = testInfo.project.name === "mobile-chrome" ? 11 : 13;
    while (new Date(Date.UTC(2029, month - 1, dayNum)).getUTCDay() === 5) dayNum += 1;
    const testDate = `2029-0${month}-${String(dayNum).padStart(2, "0")}`;
    await page.goto("/en/booking");

    await page.getByLabel(/Patient Full Name/i).fill("Amina Mohamed");
    await page.getByLabel(/Phone \/ WhatsApp/i).fill("+252615551010");
    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/appointments/slots?date=${testDate}`) &&
          res.status() === 200,
      ),
      page.getByLabel(/Preferred Date/i).fill(testDate),
    ]);

    // Wait for slots to render and pick 14:00 (02:00 PM)
    const slotBtn = page.getByRole("button", { name: /02:00 PM/i });
    await expect(slotBtn).toBeEnabled();
    await slotBtn.click();

    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Submit Appointment Request/i }).click();

    await expect(
      page.getByRole("heading", { name: "Appointment Request Submitted" }),
    ).toBeVisible();
    await expect(page.getByText(/APT-\d{4}/)).toBeVisible();

    // Reload booking page on same date and verify 02:00 PM is now marked booked/disabled
    await page.goto("/en/booking");
    await expect(page.getByRole("button", { name: /09:00 AM/i })).toBeVisible();
    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/appointments/slots?date=${testDate}`) &&
          res.status() === 200,
      ),
      page.getByLabel(/Preferred Date/i).fill(testDate),
    ]);
    await expect(page.getByRole("button", { name: /02:00 PM/i })).toBeDisabled();
  });

  test("protects admin routes from unauthenticated access and supports demo login + confirmation", async ({
    page,
    request,
  }) => {
    // Unauthorized API request must return 401
    const apiRes = await request.put("/api/admin/settings", {
      data: { clinicPhone: "+252" },
    });
    expect(apiRes.status()).toBe(401);

    // Visiting /admin/dashboard unauthenticated redirects to /admin/login
    await page.goto("/admin/dashboard");
    await page.waitForURL("**/admin/login");
    await expect(
      page.getByRole("heading", { name: "Clinical Admin Sign In" }),
    ).toBeVisible();

    // Enter local demo admin if demo mode is enabled; otherwise verify live Supabase login form
    const demoBtn = page.getByRole("button", { name: "Enter Local Demo Admin" });
    if (await demoBtn.isVisible().catch(() => false)) {
      await demoBtn.click();
      await page.waitForURL("**/admin/dashboard");
      await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
      await expect(page.getByText("APT-1042")).toBeVisible();
      const confirmBtn = page.getByRole("button", { name: "Confirm" }).first();
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
      }
    } else {
      await expect(page.getByRole("button", { name: "Sign In" })).toBeVisible();
    }
  });
});
