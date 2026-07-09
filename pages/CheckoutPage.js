const { BasePage } = require("./BasePage");

class CheckoutPage extends BasePage {
  constructor(page) {
    super(page);

    this.checkoutHeading = page
      .getByRole("heading", {
        name: /besteloverzicht|bestelling|checkout|afrekenen/i,
      })
      .first();

    this.nextStepButton = page.locator('button[data-area="next"]');
    this.paymentOptions = page.getByTestId("payment-options");
    this.invoicePayment = page
      .getByRole("radio", { name: /factuur|invoice/i })
      .or(
        page
          .getByTestId("payment-options")
          .getByRole("radio", { name: /factuur|invoice/i }),
      );
    this.itemQuantity = page.getByTestId("item-quantity");
    this.continueOrderButton = page
      .getByRole("button", { name: /^Doorgaan met bestellen$/i })
      .or(
        page
          .locator("span")
          .filter({ hasText: "Doorgaan met bestellen" })
          .first(),
      )
      .first();
    this.selectedAddressButton = page
      .locator("div.whx5410._10ufzrh2")
      .locator("button")
      .nth(0);

    this.placeOrderButton = page.getByRole("button", {
      name: "Plaats bestelling",
    });

    this.orderConfirmationNextButton = page.locator('button[data-area="next"]');

    this.termsCheckbox = page
      .getByRole("checkbox", {
        name: /voorwaarden|terms|conditions|akkoord/i,
      })
      .first();
  }

  async waitForCheckout() {
    await this.page.waitForURL(/\/checkout/, { timeout: 60_000 });
    await this.acceptCookiesIfVisible();
    await this.itemQuantity
      .first()
      .waitFor({ state: "visible", timeout: 60_000 });
    await this.checkoutHeading.waitFor({ state: "visible" });
  }

  async selectDeliveryAddress() {
    // considering the exact locator from the flaky checkout state.

    if (await this.selectedAddressButton.isVisible().catch(() => false)) {
      await this.selectedAddressButton.click();
      return;
    }

    const radios = this.page.locator(
      'input[type="radio"]:not([value="invoice"]), [role="radio"]:not([value="invoice"])',
    );
    const count = await radios.count();
    for (let i = 0; i < count; i++) {
      const radio = radios.nth(i);
      const inPayment = await radio.evaluate(
        (el) => el.closest('[data-testid="payment-options"]') !== null,
      );
      if (!inPayment && (await radio.isVisible().catch(() => false))) {
        await radio.click({ force: true });
        break;
      }
    }
  }

  async continueWithOrder() {
    if (await this.continueOrderButton.isVisible().catch(() => false)) {
      await this.continueOrderButton.click();
      await this.waitForPageLoad("domcontentloaded");
      return true;
    }

    return false;
  }

  async selectPaymentIfNeeded() {
    if (await this.invoicePayment.isVisible().catch(() => false)) {
      const checked = await this.invoicePayment.getAttribute("aria-checked");
      if (checked !== "true") {
        await this.invoicePayment.click();
      }
    }
  }

  async acceptTermsIfPresent() {
    if (await this.termsCheckbox.isVisible().catch(() => false)) {
      const checked = await this.termsCheckbox.isChecked().catch(() => false);
      if (!checked) {
        await this.termsCheckbox.check();
      }
    }
  }

  async goToOrderConfirmation() {
    await this.orderConfirmationNextButton.waitFor({ state: "visible" });

    const enabled = await this.page
      .waitForFunction(
        () => {
          const btn = document.querySelector('button[data-area="next"]');
          return (
            btn && !btn.disabled && btn.getAttribute("aria-disabled") !== "true"
          );
        },
        null,
        { timeout: 15_000 },
      )
      .then(() => true)
      .catch(() => false);

    if (!enabled) {
      return false;
    }

    await this.click(this.orderConfirmationNextButton);
    await this.waitForPageLoad("domcontentloaded");
    return true;
  }

  async waitForCheckoutReady() {
    await this.waitForCheckout();

    await this.placeOrderButton.waitFor({ state: "visible", timeout: 60_000 });
    await this.page
      .waitForFunction(
        () => {
          const buttons = Array.from(document.querySelectorAll("button"));
          const placeOrder = buttons.find((button) =>
            (button.textContent || "").includes("Plaats bestelling"),
          );
          return (
            placeOrder &&
            !placeOrder.disabled &&
            placeOrder.getAttribute("aria-disabled") !== "true"
          );
        },
        null,
        { timeout: 60_000 },
      )
      .catch(() => {});
  }

  /**
   * I am using this to return the element I found, or 'null'
   * if the item didn't show up on the page.
   * @returns {Promise<import('@playwright/test').Locator | null>}
   */
  async getVisiblePlaceOrderButton() {
    try {
      await this.placeOrderButton.waitFor({
        state: "visible",
        timeout: 60_000,
      });
      const enabled = await this.placeOrderButton.isEnabled();
      return enabled ? this.placeOrderButton : null;
    } catch {
      return null;
    }
  }

  async clickPlaceOrderButton() {
    const placeOrder = await this.getVisiblePlaceOrderButton();
    if (!placeOrder) {
      throw new Error(
        'Could not find enabled "Plaats bestelling" button on checkout page.',
      );
    }

    await placeOrder.scrollIntoViewIfNeeded();
    await placeOrder.click({ timeout: 30_000 });
    await this.page
      .getByRole("heading", { name: "Dank u voor uw bestelling" })
      .or(this.page.getByText("Dank u voor uw bestelling"))
      .first()
      .waitFor({ state: "visible", timeout: 60_000 });
    return true;
  }

  async completeCheckout() {
    await this.waitForCheckoutReady();
    await this.selectDeliveryAddress();
    await this.selectPaymentIfNeeded();
    await this.acceptTermsIfPresent();

    // finding the "Plaats bestelling" is on the checkout overview page

    const placedOnOverview = await this.clickPlaceOrderButton();
    if (placedOnOverview) {
      return true;
    }

    /**  I am using this to handle the multi-step checkout process. It keeps the logic clean by splitting the checkout into a separate 
     "next step" and "confirm order" flow.*/

    const advanced = await this.goToOrderConfirmation().catch(() => false);
    if (!advanced) {
      return false;
    }

    return this.clickPlaceOrderButton();
  }

  async submitOrder() {
    await this.clickPlaceOrderButton();
  }

  getLineForProduct(productNumber) {
    return this.page.getByTestId(`quotation-line-${productNumber}`);
  }

  async getQuantityFor(productNumber) {
    const line = this.getLineForProduct(productNumber);
    await line.waitFor({ state: "visible" });
    const qty = line.getByTestId("item-quantity");
    if (await qty.isVisible().catch(() => false)) {
      const text = ((await qty.textContent()) || "").trim();
      const match = text.match(/(\d+)/);
      return match ? match[1] : text;
    }
    return "";
  }

  getCheckoutHeading() {
    return this.checkoutHeading;
  }

  getPlaceOrderButton() {
    return this.placeOrderButton;
  }

  getNextStepButton() {
    return this.nextStepButton;
  }
}

module.exports = { CheckoutPage };
