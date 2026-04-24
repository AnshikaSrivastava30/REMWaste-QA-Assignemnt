import { test, expect } from "@playwright/test";
import { BookingPage } from "../BookingPage";

test.describe("General Waste Booking Flow", () => {
  let booking: BookingPage;

  test.beforeEach(async ({ page }) => {
    booking = new BookingPage(page);
    await booking.goto();
  });

  // ── Step 1: Postcode ─────────────────────────────────────────────────────────

  test("shows postcode step on initial load", async ({ page }) => {
    await expect(page.getByTestId("step-postcode")).toBeVisible();
    await expect(page.getByTestId("postcode-input")).toBeVisible();
    await expect(page.getByTestId("postcode-lookup-btn")).toBeVisible();
  });

  test("lookup button disabled for short input", async ({ page }) => {
    await page.getByTestId("postcode-input").fill("SW1");
    await expect(page.getByTestId("postcode-lookup-btn")).toBeDisabled();
  });

  test("shows validation error for invalid postcode format", async ({ page }) => {
    await page.getByTestId("postcode-input").fill("INVALID");
    await page.getByTestId("postcode-lookup-btn").click();
    await expect(page.getByTestId("validation-error")).toBeVisible();
    await expect(page.getByTestId("validation-error")).toContainText("valid UK postcode");
  });

  test("shows loading state during postcode lookup", async ({ page }) => {
    // Use M1 1AE which has 3s latency
    await booking.enterPostcode("M1 1AE");
    await page.getByTestId("postcode-lookup-btn").click();
    await expect(page.getByTestId("loading-state")).toBeVisible();
    // Clean up
    await booking.waitForAddressList();
  });

  test("SW1A 1AA returns 13 addresses", async ({ page }) => {
    await booking.lookupPostcode("SW1A 1AA");
    await booking.waitForAddressList();
    const items = page.getByTestId(/^address-option-/);
    await expect(items).toHaveCount(13);
  });

  test("EC1A 1BB shows empty state", async ({ page }) => {
    await booking.lookupPostcode("EC1A 1BB");
    await booking.waitForEmptyState();
    await expect(page.getByTestId("empty-state")).toContainText("No addresses found");
  });

  test("BS1 4DJ shows error on first call then succeeds on retry", async ({ page }) => {
    await booking.lookupPostcode("BS1 4DJ");
    await booking.waitForErrorState();
    await expect(page.getByTestId("error-state")).toBeVisible();
    await booking.clickRetry();
    await booking.waitForAddressList();
  });

  test("can select an address from the list", async ({ page }) => {
    await booking.lookupPostcode("SW1A 1AA");
    await booking.waitForAddressList();
    await booking.selectAddressById("addr_1");
    const btn = page.getByTestId("address-option-addr_1");
    await expect(btn).toHaveAttribute("aria-pressed", "true");
  });

  test("Continue button disabled when no address selected", async ({ page }) => {
    await booking.lookupPostcode("SW1A 1AA");
    await booking.waitForAddressList();
    await expect(page.getByTestId("next-btn-step1")).toBeDisabled();
  });

  test("Continue enabled after selecting address", async ({ page }) => {
    await booking.lookupPostcode("SW1A 1AA");
    await booking.waitForAddressList();
    await booking.selectFirstAddress();
    await expect(page.getByTestId("next-btn-step1")).toBeEnabled();
  });

  test("manual entry form appears for empty postcode", async ({ page }) => {
    await booking.lookupPostcode("EC1A 1BB");
    await booking.waitForEmptyState();
    await page.getByTestId("manual-entry-btn").click();
    await expect(page.getByTestId("manual-entry-form")).toBeVisible();
  });

  // ── Step 2: Waste Type ───────────────────────────────────────────────────────

  test("advances to waste type step after selecting address", async () => {
    await booking.completeStep1();
    await expect(booking["page"].getByTestId("step-waste-type")).toBeVisible();
  });

  test("can select General waste type", async ({ page }) => {
    await booking.completeStep1();
    await booking.selectWasteType("general");
    await expect(page.getByTestId("waste-type-general")).toHaveAttribute("aria-checked", "true");
  });

  test("selecting plasterboard shows branching options", async ({ page }) => {
    await booking.completeStep1();
    await booking.selectWasteType("plasterboard");
    await expect(page.getByTestId("plasterboard-options")).toBeVisible();
    await expect(page.getByTestId("plasterboard-option-plasterboard_only")).toBeVisible();
    await expect(page.getByTestId("plasterboard-option-mixed_general")).toBeVisible();
    await expect(page.getByTestId("plasterboard-option-bagged_separately")).toBeVisible();
  });

  test("Continue disabled until plasterboard option selected", async ({ page }) => {
    await booking.completeStep1();
    await booking.selectWasteType("plasterboard");
    await expect(page.getByTestId("next-btn-step2")).toBeDisabled();
    await booking.selectPlasterboardOption("plasterboard_only");
    await expect(page.getByTestId("next-btn-step2")).toBeEnabled();
  });

  test("heavy waste shows warning notice", async ({ page }) => {
    await booking.completeStep1();
    await booking.selectWasteType("heavy");
    await expect(page.getByTestId("heavy-waste-notice")).toBeVisible();
  });

  test("Back button on step 2 returns to step 1", async () => {
    await booking.completeStep1();
    await booking.clickBack2();
  });

  // ── Step 3: Skip Selection ───────────────────────────────────────────────────

  test("skip list loads after waste type selection", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2General();
    await booking.waitForSkipList();
    const items = page.getByTestId(/^skip-option-/);
    await expect(items).toHaveCount(8);
  });

  test("heavy waste disables 12-yard and 14-yard and 16-yard skips", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2Heavy();
    await booking.waitForSkipList();
    await expect(page.getByTestId("skip-option-skip_12yd")).toHaveAttribute("aria-disabled", "true");
    await expect(page.getByTestId("skip-option-skip_14yd")).toHaveAttribute("aria-disabled", "true");
    await expect(page.getByTestId("skip-option-skip_16yd")).toHaveAttribute("aria-disabled", "true");
  });

  test("disabled skips show unavailable badge", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2Heavy();
    await booking.waitForSkipList();
    await expect(page.getByTestId("skip-disabled-badge-skip_12yd")).toBeVisible();
  });

  test("disabled skips cannot be selected", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2Heavy();
    await booking.waitForSkipList();
    const disabledSkip = page.getByTestId("skip-option-skip_12yd");
    await expect(disabledSkip).toBeDisabled();
  });

  test("can select an enabled skip", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2General();
    await booking.waitForSkipList();
    await booking.selectSkipById("skip_4yd");
    await expect(page.getByTestId("skip-option-skip_4yd")).toHaveAttribute("aria-checked", "true");
  });

  // ── Step 4: Review ───────────────────────────────────────────────────────────

  test("review step shows booking summary", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2General();
    await booking.completeStep3();
    await expect(page.getByTestId("booking-summary")).toBeVisible();
  });

  test("review step shows price breakdown with VAT", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2General();
    await booking.waitForSkipList();
    await booking.selectSkipById("skip_4yd"); // £120
    await booking.clickNext3();
    await expect(page.getByTestId("price-breakdown")).toBeVisible();
    await expect(page.getByTestId("total-price")).toContainText("£144.00"); // 120 + 20% VAT
  });

  test("confirms booking and shows booking reference", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2General();
    await booking.completeStep3();
    await booking.clickConfirm();
    await booking.waitForConfirmation();
    const id = await booking.getBookingId();
    expect(id).toMatch(/^BK-/);
  });

  test("confirm button disabled during submission (prevent double submit)", async ({ page }) => {
    await booking.completeStep1();
    await booking.completeStep2General();
    await booking.completeStep3();

    // Click confirm and immediately check button is disabled
    const confirmBtn = page.getByTestId("confirm-btn");
    await confirmBtn.click();
    await expect(confirmBtn).toBeDisabled();
  });

  // ── Full end-to-end general flow ─────────────────────────────────────────────

  test("completes full general waste booking from start to finish", async ({ page }) => {
    await booking.completeFullBooking("general");
    await expect(page.getByTestId("booking-confirmed")).toBeVisible();
    const id = await booking.getBookingId();
    expect(id).toBeTruthy();
    expect(id).toMatch(/^BK-[A-Z0-9]{5}$/);
  });
});
