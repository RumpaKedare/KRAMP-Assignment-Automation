const { BasePage } = require("./BasePage");

class LoginPage extends BasePage {
  constructor(page) {
    super(page);

    this.usernameInput = page
      .getByTestId("username")
      .or(page.locator('#username, input[name="username"]'))
      .first();

    this.passwordInput = page
      .getByTestId("password")
      .or(page.locator('input[name="password"][type="password"]'))
      .first();

    this.loginSubmit = page
      .getByRole("button", { name: /inloggen|log ?in|sign ?in/i })
      .first();

    this.errorMessage = page.getByRole("alert");
  }

  async waitForForm() {
    await this.usernameInput.waitFor({ state: "visible" });
    await this.passwordInput.waitFor({ state: "visible" });
  }

  async login(username, password) {
    await this.acceptCookiesIfVisible();
    await this.waitForForm();
    await this.fill(this.usernameInput, username);
    await this.fill(this.passwordInput, password);
    await this.click(this.loginSubmit);
    await this.page.waitForURL(
      (url) => url.hostname === "qa-task.demo.kramp.com",
      { timeout: 60_000 },
    );
    await this.waitForPageLoad("domcontentloaded");
    await this.acceptCookiesIfVisible();
  }

  getErrorMessage() {
    return this.errorMessage.first();
  }

  getLoginSubmit() {
    return this.loginSubmit;
  }
}

module.exports = { LoginPage };
