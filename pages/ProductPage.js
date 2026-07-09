const { BasePage } = require("./BasePage");

class ProductPage extends BasePage {
  constructor(page) {
    super(page);

    this.itemNumber = page.getByTestId("ItemNumber");
    this.itemName = page.getByTestId("ItemName");
    this.productHeader = page.getByTestId("ProductHeader");

    this.quantityInput = page.getByTestId("SetQuantityInput");
    this.addToCartButton = page.getByTestId("AddToQuotationButton");

    this.cartLink = page.getByTestId("shopping-cart-item-trigger");
    this.cartCounter = page.getByTestId("shopping-cart-counter");
  }

  async waitForProductDetails() {
    await this.acceptCookiesIfVisible();
    await this.itemNumber.waitFor({ state: "visible" });
    await this.itemName.waitFor({ state: "visible" });
  }

  async getProductName() {
    await this.waitForProductDetails();
    return this.getText(this.itemName);
  }

  async getProductNumber() {
    await this.waitForProductDetails();
    return this.getText(this.itemNumber);
  }

  async setQuantity(quantity) {
    await this.quantityInput.waitFor({ state: "visible" });
    await this.fill(this.quantityInput, String(quantity));
  }

  async addToCart() {
    if (await this.quantityInput.isVisible().catch(() => false)) {
      await this.fill(this.quantityInput, "1");
    }
    await this.addToCartButton.waitFor({ state: "visible" });
    await this.click(this.addToCartButton);
    await this.cartCounter.waitFor({ state: "visible" }).catch(() => {});
  }

  async openCart() {
    /**I am using direct navigation because clicking the cart flyout 
was too flaky. Going straight to the URL is much more stable.*/

    await this.page.goto("/shop-nl/nl/shopping-cart", {
      waitUntil: "domcontentloaded",
    });
    await this.waitForPageLoad("domcontentloaded");
  }

  getAddToCartButton() {
    return this.addToCartButton;
  }
}

module.exports = { ProductPage };
