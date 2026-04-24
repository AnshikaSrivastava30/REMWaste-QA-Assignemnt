import { Page, expect } from "@playwright/test";

export class BookingPage {
  constructor(private page: Page) {}

  // ── Navigation ───────────────────────────────────────────────────────────────

  async goto() {
    await this.page.goto("/");
    await expect(this.page.getByTestId("step-postcode")).toBeVisible();
  }

  // ── Step 1: Postcode ─────────────────────────────────────────────────────────

  async enterPostcode(postcode: string) {
    await this.page.getByTestId("postcode-input").fill(postcode);
  }

  async clickLookup() {
    await this.page.getByTestId("postcode-lookup-btn").click();
  }

  async lookupPostcode(postcode: string) {
    await this.enterPostcode(postcode);
    await this.clickLookup();
  }

  async waitForAddressList() {
    await expect(this.page.getByTestId("address-list")).toBeVisible({
      timeout: 10000,
    });
  }

  async waitForEmptyState() {
    await expect(this.page.getByTestId("empty-state")).toBeVisible({
      timeout: 10000,
    });
  }

  async waitForErrorState() {
    await expect(this.page.getByTestId("error-state")).toBeVisible({
      timeout: 10000,
    });
  }

  async selectFirstAddress() {
    const first = this.page.getByTestId(/^address-option-/).first();
    await first.click();
  }

  async selectAddressById(id: string) {
    await this.page.getByTestId(`address-option-${id}`).click();
  }

  async clickNext1() {
    await this.page.getByTestId("next-btn-step1").click();
    await expect(this.page.getByTestId("step-waste-type")).toBeVisible();
  }

  async clickRetry() {
    await this.page.getByTestId("retry-btn").click();
  }

  // ── Step 2: Waste Type ───────────────────────────────────────────────────────

  async selectWasteType(type: "general" | "heavy" | "plasterboard") {
    await this.page.getByTestId(`waste-type-${type}`).click();
  }

  async selectPlasterboardOption(
    option: "plasterboard_only" | "mixed_general" | "bagged_separately"
  ) {
    await this.page.getByTestId(`plasterboard-option-${option}`).click();
  }

  async clickNext2() {
    await this.page.getByTestId("next-btn-step2").click();
    await expect(this.page.getByTestId("step-skip")).toBeVisible({
      timeout: 10000,
    });
  }

  async clickBack2() {
    await this.page.getByTestId("back-btn-step2").click();
    await expect(this.page.getByTestId("step-postcode")).toBeVisible();
  }

  // ── Step 3: Skip ─────────────────────────────────────────────────────────────

  async waitForSkipList() {
    await expect(this.page.getByTestId("skips-list")).toBeVisible({
      timeout: 10000,
    });
  }

  async selectSkipById(id: string) {
    await this.page.getByTestId(`skip-option-${id}`).click();
  }

  async selectFirstEnabledSkip() {
    const skips = this.page.getByTestId(/^skip-option-/);
    const count = await skips.count();
    for (let i = 0; i < count; i++) {
      const skip = skips.nth(i);
      const disabled = await skip.getAttribute("aria-disabled");
      if (disabled !== "true") {
        await skip.click();
        return;
      }
    }
    throw new Error("No enabled skips found");
  }

  async clickNext3() {
    await this.page.getByTestId("next-btn-step3").click();
    await expect(this.page.getByTestId("step-review")).toBeVisible();
  }

  async clickBack3() {
    await this.page.getByTestId("back-btn-step3").click();
  }

  // ── Step 4: Review ───────────────────────────────────────────────────────────

  async clickConfirm() {
    await this.page.getByTestId("confirm-btn").click();
  }

  async waitForConfirmation() {
    await expect(this.page.getByTestId("booking-confirmed")).toBeVisible({
      timeout: 10000,
    });
  }

  async getBookingId() {
    return this.page.getByTestId("booking-id").textContent();
  }

  async getTotalPrice() {
    return this.page.getByTestId("total-price").textContent();
  }

  // ── Composite helpers ────────────────────────────────────────────────────────

  async completeStep1(postcode = "SW1A 1AA") {
    await this.lookupPostcode(postcode);
    await this.waitForAddressList();
    await this.selectFirstAddress();
    await this.clickNext1();
  }

  async completeStep2General() {
    await this.selectWasteType("general");
    await this.clickNext2();
  }

  async completeStep2Heavy() {
    await this.selectWasteType("heavy");
    await this.clickNext2();
  }

  async completeStep2Plasterboard(
    option: "plasterboard_only" | "mixed_general" | "bagged_separately" = "plasterboard_only"
  ) {
    await this.selectWasteType("plasterboard");
    await this.selectPlasterboardOption(option);
    await this.clickNext2();
  }

  async completeStep3() {
    await this.waitForSkipList();
    await this.selectFirstEnabledSkip();
    await this.clickNext3();
  }

  async completeFullBooking(
    type: "general" | "heavy" | "plasterboard" = "general"
  ) {
    await this.goto();
    await this.completeStep1();
    if (type === "general") await this.completeStep2General();
    else if (type === "heavy") await this.completeStep2Heavy();
    else await this.completeStep2Plasterboard();
    await this.completeStep3();
    await this.clickConfirm();
    await this.waitForConfirmation();
  }
}
