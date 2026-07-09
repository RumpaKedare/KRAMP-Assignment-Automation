const { BasePage } = require("./BasePage");

class OrderConfirmationPage extends BasePage {
  constructor(page) {
    super(page);

    this.confirmationHeading = page.getByRole("heading", {
      name: "Dank u voor uw bestelling",
    });

    this.confirmationMessage = page.getByText("Dank u voor uw bestelling");

    this.orderNumber = page
      .getByText(
        /bestelnummer|order\s*(number|nr\.?|#|id)|confirmation\s*(number|nr)/i,
      )
      .first();
  }

  async waitForConfirmation() {
    await this.confirmationHeading.waitFor({
      state: "visible",
      timeout: 60_000,
    });
  }

  /**
   * Keeping the browser on the confirmation page for a longer period.
   */
  async stayOnConfirmationPage() {
    await this.confirmationHeading.waitFor({
      state: "visible",
      timeout: 60_000,
    });
    await this.page.waitForTimeout(30_000);
  }

  async getProductNumberFor(productNumber) {
    const match = this.page.getByText(productNumber, { exact: false }).first();
    if (await match.isVisible().catch(() => false)) {
      return productNumber;
    }
    return "";
  }

  async getQuantityFor(productNumber) {
    const line = this.page
      .locator("tr, li, div, section")
      .filter({ hasText: productNumber })
      .first();

    if (!(await line.isVisible().catch(() => false))) {
      return "";
    }

    const qty = line.locator(
      'input[data-testid*="quantity" i], input[type="number"], input[inputmode="numeric"]',
    );
    if (
      await qty
        .first()
        .isVisible()
        .catch(() => false)
    ) {
      return ((await qty.first().inputValue()) || "").trim();
    }

    const text = await line.innerText();
    const match = text.match(/\b([1-9]\d*)\b/);
    return match ? match[1] : "1";
  }

  getConfirmationHeading() {
    return this.confirmationHeading;
  }

  getConfirmationMessage() {
    return this.confirmationMessage;
  }
}

module.exports = { OrderConfirmationPage };
