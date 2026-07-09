const { BasePage } = require("./BasePage");
const { BASE_PATH } = require("../utils/constants");

/**
 * I am using this to handle the initial login gate.
 * Since I've already configured HTTP Basic Auth in the config file,
 * this just opens the page, clears the cookies, and hits the login button.
 */

class SecurityLoginPage extends BasePage {
  constructor(page) {
    super(page);

    this.acceptCookiesButton = page.getByRole("button", {
      name: /alle cookies accepteren|accept all cookies/i,
    });
    this.loginButton = page.getByRole("link", { name: /^login$/i });
  }

  /**
   * Opening the NL shop. Use an explicit shop path — `goto('/')` resolves to the site root.
   */
  async open() {
    await this.goto(BASE_PATH);
    await this.waitForPageLoad("domcontentloaded");
  }

  /**
   * "Accept cookies" and wait until the banner disappears.
   */
  async acceptCookies() {
    await this.acceptCookiesButton.waitFor({ state: "visible" });
    await this.click(this.acceptCookiesButton);
    await this.waitForHidden(this.acceptCookiesButton);
  }

  async clickLogin() {
    await this.loginButton.waitFor({ state: "visible" });
    await this.click(this.loginButton);
    await this.page.waitForURL(/qa-task-login\.demo\.kramp\.com/, {
      timeout: 45_000,
    });
    await this.acceptCookiesIfVisible();
  }

  /**
   * I am using this to set the stage for my test: I open the shop,
   * accept the cookie banner, and click the login button to start the flow.
   */

  async completeSecurityGate() {
    await this.open();
    await this.acceptCookies();
    await this.clickLogin();
  }
}

module.exports = { SecurityLoginPage };
