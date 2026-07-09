const { BasePage } = require("./BasePage");

/**
 * I am using this to pick the first product I see in the
 * search results and open its details page.
 */

class SearchPage extends BasePage {
  constructor(page) {
    super(page);

    this.resultsHeading = page.getByRole("heading", {
      name: /zoekresultaten|search results|results for/i,
    });

    this.productTiles = page.getByTestId("item-tile");
    this.productTitles = page.getByTestId("item-tile-title");
    this.productLinks = page.locator('a[href*="/p/"]');

    this.noResultsMessage = page.getByText(
      /geen resultaten gevonden|no results found|geen zoekresultaten|^0 zoekresultaten|^0 results/i,
    );
  }

  getResults() {
    return this.productTiles;
  }

  getFirstProductLink() {
    return this.productTitles.first();
  }

  async waitForResults() {
    await this.productTiles.first().waitFor({ state: "visible" });
  }

  async openFirstProduct() {
    await this.waitForResults();
    await this.click(this.productTitles.first());
    await this.page.waitForURL(/\/p\//, { timeout: 45_000 });
    await this.waitForPageLoad("domcontentloaded");
  }

  getNoResultsMessage() {
    return this.noResultsMessage.first();
  }

  getResultCount() {
    return this.resultsHeading.first();
  }
}

module.exports = { SearchPage };
