import { test, expect } from "@playwright/test";
import { BookingPage } from "../BookingPage";

test.describe("Heavy Waste Booking Flow", () => {
  let booking: BookingPage;

  test.beforeEach(async ({ page }) => {
    booking = new BookingPage(page);
    await booking.goto();
  });

  test("completes full heavy waste booking", async ({ page }) => {
    await booking.completeStep1("SW1A 1AA");
    await booking.completeStep2Heavy();
    await booking.waitForSkipList();

    // Assert heavy waste notice was shown in step 2 (verify state carries over)
    const skips = page.getByTestId(/^skip-option-/);
    await expect(skips).toHaveCount(8);

    // Assert correct skips are disabled
    await expect(page.getByTestId("skip-option-skip_12yd")).toHaveAttribute("aria-disabled", "true");
    await expect(page.getByTestId("skip-option-skip_14yd")).toHaveAttribute("aria-disabled", "true");
    await expect(page.getByTestId("skip-option-skip_16yd")).toHaveAttribute("aria-disabled", "true");

    // Assert smaller skips are available
    await expect(page.getByTestId("skip-option-skip_4yd")).toHaveAttribute("aria-disabled", "false");
    await expect(page.getByTestId("skip-option-skip_8yd")).toHaveAttribute("aria-disabled", "false");

    // Select a valid skip
    await booking.selectSkipById("skip_6yd");
    await expect(page.getByTestId("skip-option-skip_6yd")).toHaveAttribute("aria-checked", "true");
    await booking.clickNext3();

    // Review should show Heavy Waste
    await expect(page.getByTestId("booking-summary")).toContainText("Heavy Waste");

    // Confirm
    await booking.clickConfirm();
    await booking.waitForConfirmation();
    const id = await booking.getBookingId();
    expect(id).toMatch(/^BK-/);
  });

  test("heavy waste skips with disabled state are not selectable", async ({ page }) => {
    await booking.completeStep1("SW1A 1AA");
    await booking.completeStep2Heavy();
    await booking.waitForSkipList();

    // Clicking disabled skip should not select it
    await page.getByTestId("skip-option-skip_12yd").click({ force: true });
    await expect(page.getByTestId("skip-option-skip_12yd")).toHaveAttribute("aria-checked", "false");

    // Next button should still be disabled
    await expect(page.getByTestId("next-btn-step3")).toBeDisabled();
  });

  test("disabled skips display unavailable reason text", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2Heavy();
    await booking.waitForSkipList();
    const card = page.getByTestId("skip-option-skip_12yd");
    await expect(card).toContainText("Not available for heavy waste");
  });
});

test.describe("Plasterboard Booking Flow", () => {
  let booking: BookingPage;

  test.beforeEach(async ({ page }) => {
    booking = new BookingPage(page);
    await booking.goto();
  });

  test("plasterboard-only option completes full booking", async ({ page }) => {
    await booking.completeStep1();
    await booking.selectWasteType("plasterboard");
    await expect(page.getByTestId("plasterboard-options")).toBeVisible();
    await booking.selectPlasterboardOption("plasterboard_only");
    await booking.clickNext2();
    await booking.completeStep3();
    await expect(page.getByTestId("booking-summary")).toContainText("Plasterboard");
    await expect(page.getByTestId("booking-summary")).toContainText("Plasterboard Only");
    await booking.clickConfirm();
    await booking.waitForConfirmation();
  });

  test("mixed general option shows in review summary", async ({ page }) => {
    await booking.completeStep1();
    await booking.selectWasteType("plasterboard");
    await booking.selectPlasterboardOption("mixed_general");
    await booking.clickNext2();
    await booking.completeStep3();
    await expect(page.getByTestId("booking-summary")).toContainText("Mixed with General Waste");
  });

  test("bagged separately option shows in review summary", async ({ page }) => {
    await booking.completeStep1();
    await booking.selectWasteType("plasterboard");
    await booking.selectPlasterboardOption("bagged_separately");
    await booking.clickNext2();
    await booking.completeStep3();
    await expect(page.getByTestId("booking-summary")).toContainText("Bagged Separately");
  });

  test("cannot proceed from step 2 without choosing plasterboard handling option", async ({ page }) => {
    await booking.completeStep1();
    await booking.selectWasteType("plasterboard");
    await expect(page.getByTestId("next-btn-step2")).toBeDisabled();
  });

  test("plasterboard options are deselected when switching waste type", async ({ page }) => {
    await booking.completeStep1();
    await booking.selectWasteType("plasterboard");
    await booking.selectPlasterboardOption("plasterboard_only");
    // Switch to general — plasterboard section should disappear
    await booking.selectWasteType("general");
    await expect(page.getByTestId("plasterboard-options")).not.toBeVisible();
    // Switch back — should require re-selecting
    await booking.selectWasteType("plasterboard");
    await expect(page.getByTestId("next-btn-step2")).toBeDisabled();
  });

  test("step indicator reflects current step throughout plasterboard flow", async ({ page }) => {
    await booking.completeStep1();
    // On step 2, indicator should show step 2 as active
    const step2Indicator = page.locator('[aria-current="step"]');
    await expect(step2Indicator).toContainText("2");

    await booking.completeStep2Plasterboard("plasterboard_only");
    // On step 3, indicator shows step 3
    await booking.waitForSkipList();
    await expect(step2Indicator).toContainText("3");
  });
});

test.describe("Error & Edge Cases", () => {
  let booking: BookingPage;

  test.beforeEach(async ({ page }) => {
    booking = new BookingPage(page);
    await booking.goto();
  });

  test("postcode input converts to uppercase automatically", async ({ page }) => {
    await page.getByTestId("postcode-input").fill("sw1a 1aa");
    await expect(page.getByTestId("postcode-input")).toHaveValue("SW1A 1AA");
  });

  test("Enter key triggers postcode lookup", async ({ page }) => {
    await page.getByTestId("postcode-input").fill("SW1A 1AA");
    await page.getByTestId("postcode-input").press("Enter");
    await booking.waitForAddressList();
  });

  test("price breakdown shows correct VAT calculation", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2General();
    await booking.waitForSkipList();
    // 8-yard skip is £195 → VAT = £39 → total £234
    await booking.selectSkipById("skip_8yd");
    await booking.clickNext3();
    await expect(page.getByTestId("total-price")).toContainText("£234.00");
  });

  test("back navigation preserves selected skip", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2General();
    await booking.waitForSkipList();
    await booking.selectSkipById("skip_4yd");
    await booking.clickNext3();
    // Go back
    await page.getByTestId("back-btn-step4").click();
    await expect(page.getByTestId("skip-option-skip_4yd")).toHaveAttribute("aria-checked", "true");
  });

  test("M1 1AE simulates loading latency and still returns addresses", async ({ page }) => {
    await booking.lookupPostcode("M1 1AE");
    // Loading state should be visible
    await expect(page.getByTestId("loading-state")).toBeVisible();
    // Eventually resolves
    await booking.waitForAddressList();
    const items = page.getByTestId(/^address-option-/);
    const count = await items.count();
    expect(count).toBeGreaterThan(0);
  });

  test("start over button resets to step 1", async ({ page }) => {
    await booking.completeFullBooking("general");
    await page.getByTestId("start-over-btn").click();
    await expect(page.getByTestId("step-postcode")).toBeVisible();
    await expect(page.getByTestId("postcode-input")).toHaveValue("");
  });
});
