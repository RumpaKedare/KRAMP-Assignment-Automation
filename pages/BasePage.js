/**
 * This is the base class for all pages. I am using it to keep navigation
 * and clicks consistent across the suite. Keep assertions in the test files.
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * I am using this to navigate around the site. I prefer using full paths
   * like '/shop-nl/nl' rather than '/', just to make sure we land on the
   * correct regional shop every time.
   */

  async goto(path = "/shop-nl/nl") {
    await this.page.goto(path, { waitUntil: "domcontentloaded" });
  }

  /**
   * I am using this to wait for the page to reach a specific state.
   * I default to 'domcontentloaded' since waiting for 'networkidle'
   * was often leading to unnecessary timeouts on this site.
   *
   * @param {'load' | 'domcontentloaded' | 'networkidle'} [state='domcontentloaded']
   */

  async waitForPageLoad(state = "domcontentloaded") {
    await this.page.waitForLoadState(state);
  }

  async click(locator) {
    await locator.waitFor({ state: "visible" });
    await locator.click();
  }

  async fill(locator, value) {
    await locator.waitFor({ state: "visible" });
    await locator.fill(value);
  }

  async getText(locator) {
    await locator.waitFor({ state: "visible" });
    return ((await locator.textContent()) || "").trim();
  }

  getCurrentUrl() {
    return this.page.url();
  }

  async waitForHidden(locator) {
    await locator.waitFor({ state: "hidden" });
  }

  /**
   * I am using this to handle the OneTrust cookie banner.
   * I check for both NL and EN labels because the popup can sometimes
   * appear in either language depending on the session state.
   */

  async acceptCookiesIfVisible() {
    const acceptCookies = this.page.getByRole("button", {
      name: /alle cookies accepteren|accept all cookies/i,
    });

    if (await acceptCookies.isVisible().catch(() => false)) {
      await this.click(acceptCookies);
      await this.waitForHidden(acceptCookies);
    }
  }
}

module.exports = { BasePage };
