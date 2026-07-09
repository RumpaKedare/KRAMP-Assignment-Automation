const { BasePage } = require("./BasePage");

class HomePage extends BasePage {
  constructor(page) {
    super(page);

    this.searchInput = page
      .getByTestId("header-search-input")
      .or(page.getByRole("searchbox"))
      .or(page.getByPlaceholder(/search|zoek/i))
      .first();

    this.searchSubmit = page.getByTestId("header-search-submit").first();

    this.cartLink = page
      .getByTestId("shopping-cart-item-trigger")
      .or(page.getByRole("link", { name: /winkelwagen|cart|basket/i }))
      .first();

    this.cartCounter = page.getByTestId("shopping-cart-counter");

    this.myAccount = page
      .getByRole("button", { name: /mijn account|my account/i })
      .or(page.getByText(/mijn account|my account/i));
  }

  getLoggedInIndicator() {
    return this.myAccount.first();
  }

  getLoginControl() {
    return this.page.getByRole("link", { name: /^login$/i });
  }

  async searchForProduct(query) {
    await this.searchInput.waitFor({ state: "visible" });
    await this.fill(this.searchInput, query);

    if (await this.searchSubmit.isVisible().catch(() => false)) {
      await this.click(this.searchSubmit);
    } else {
      await this.searchInput.press("Enter");
    }

    await this.page.waitForURL(/\/search\//, { timeout: 45_000 });
    await this.waitForPageLoad("domcontentloaded");
  }

  async openCart() {
    await this.page.goto("/shop-nl/nl/shopping-cart", {
      waitUntil: "domcontentloaded",
    });
    await this.waitForPageLoad("domcontentloaded");
  }

  async getCartCountText() {
    if (await this.cartCounter.isVisible().catch(() => false)) {
      return this.getText(this.cartCounter);
    }
    return "";
  }
}

module.exports = { HomePage };
