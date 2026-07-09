const { BasePage } = require("./BasePage");

/**
 * This is a Shopping cart (quotation) page.
 */
class CartPage extends BasePage {
  constructor(page) {
    super(page);

    this.cartHeading = page
      .getByRole("heading", { name: /winkelwagen|shopping cart|cart/i })
      .or(page.getByText(/^winkelwagen$/i))
      .first();

    this.orderOverviewPanel = page.getByTestId("OrderOverviewPanel");

    this.checkoutButton = this.orderOverviewPanel
      .getByTestId("checkout-button")
      .or(page.getByRole("link", { name: /doorgaan met bestellen/i }))
      .first();

    this.emptyCartMessage = page.getByText(
      /winkelwagen is leeg|cart is empty|no items/i,
    );
  }

  async waitForCart() {
    await this.page.waitForURL(/shopping-cart/, { timeout: 45_000 });
    await this.orderOverviewPanel.waitFor({
      state: "visible",
      timeout: 45_000,
    });
  }

  /**
   * @param {string} productNumber
   * @returns {import('@playwright/test').Locator}
   */
  getLineForProduct(productNumber) {
    return this.page
      .getByTestId(`quotation-line-${productNumber}`)
      .or(this.page.getByText(productNumber, { exact: true }))
      .first();
  }

  /**
   * Clearing the existing shared-cart lines when available.
   */
  async clearCartIfPossible() {
    const options = this.page.getByRole("button", { name: /^opties$/i });
    if (!(await options.isVisible().catch(() => false))) {
      return;
    }

    await this.click(options);
    const clear = this.page.getByRole("button", {
      name: /winkelwagen wissen|clear cart|empty cart/i,
    });
    if (!(await clear.isVisible().catch(() => false))) {
      await this.page.keyboard.press("Escape");
      return;
    }

    await this.click(clear);

    // Confirming the dialog buttons (avoid matching "Winkelwagen wissen" again)

    const confirm = this.page.getByRole("button", {
      name: /^(bevestigen|bevestig|wissen|ja|yes|ok|clear|delete)$/i,
    });
    if (
      await confirm
        .first()
        .isVisible()
        .catch(() => false)
    ) {
      await this.click(confirm.first());
    }

    // Waiting  until the overview shows empty / no quotation lines
    await this.page
      .locator('[data-testid^="quotation-line-"]')
      .first()
      .waitFor({ state: "hidden", timeout: 15_000 })
      .catch(() => {});
    await this.waitForPageLoad("domcontentloaded");
  }

  async getProductNameFor(productNumber) {
    const line = this.getLineForProduct(productNumber);
    await line.waitFor({ state: "visible" });
    const container = this.page
      .locator('tr, [data-testid*="item" i], li, div')
      .filter({ hasText: productNumber })
      .first();
    const text = ((await container.innerText()) || "")
      .replace(/\s+/g, " ")
      .trim();
    return text.replace(productNumber, "").trim() || text;
  }

  async getProductNumberFor(productNumber) {
    await this.getLineForProduct(productNumber).waitFor({ state: "visible" });
    return productNumber;
  }

  async setQuantityFor(productNumber, quantity) {
    const container = this.page
      .getByTestId(`quotation-line-${productNumber}`)
      .or(
        this.page
          .locator('tr, [data-testid*="item" i], li, div')
          .filter({ hasText: productNumber }),
      )
      .first();

    await container.waitFor({ state: "visible" });

    const qtyInput = container
      .locator(
        '[data-testid="c-quotation-quantity"] input, [data-testid="c-quotation-quantity"], input[inputmode="numeric"]',
      )
      .or(this.page.getByTestId("c-quotation-quantity"))
      .first();

    if (await qtyInput.isVisible().catch(() => false)) {
      const tag = await qtyInput.evaluate((el) => el.tagName);
      const input =
        tag === "INPUT" ? qtyInput : qtyInput.locator("input").first();

      await input.waitFor({ state: "visible" });
      await input.fill(String(quantity));
      await input.press("Tab");
      await this.waitForPageLoad("domcontentloaded");
    }
  }

  async getQuantityFor(productNumber) {
    const container = this.page
      .getByTestId(`quotation-line-${productNumber}`)
      .or(
        this.page
          .locator('tr, [data-testid*="item" i], li, div')
          .filter({ hasText: productNumber }),
      )
      .first();

    await container.waitFor({ state: "visible" });

    const qty = container
      .locator(
        '[data-testid="c-quotation-quantity"] input, [data-testid="c-quotation-quantity"], [data-testid="item-quantity"], input[inputmode="numeric"]',
      )
      .or(this.page.getByTestId("c-quotation-quantity"))
      .first();

    if (await qty.isVisible().catch(() => false)) {
      const tag = await qty.evaluate((el) => el.tagName);
      let value = "";
      if (tag === "INPUT") {
        value = ((await qty.inputValue()) || "").trim();
      } else {
        const nested = qty.locator("input").first();
        if (await nested.isVisible().catch(() => false)) {
          value = ((await nested.inputValue()) || "").trim();
        } else {
          const text = ((await qty.textContent()) || "").trim();
          const match = text.match(/(\d+)/);
          value = match ? match[1] : text;
        }
      }
      if (value) {
        return value;
      }
    }

    return "";
  }

  async proceedToCheckout() {
    await this.checkoutButton.waitFor({ state: "visible", timeout: 45_000 });
    await this.click(this.checkoutButton);
    await this.page.waitForURL(/\/checkout/, { timeout: 60_000 });
    await this.waitForPageLoad("domcontentloaded");
    await this.acceptCookiesIfVisible();
  }

  getCartHeading() {
    return this.cartHeading;
  }

  getCheckoutButton() {
    return this.checkoutButton;
  }

  getEmptyCartMessage() {
    return this.emptyCartMessage.first();
  }
}

module.exports = { CartPage };
