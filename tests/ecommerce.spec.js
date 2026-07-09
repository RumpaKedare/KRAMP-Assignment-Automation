const { test, expect } = require("@playwright/test");
const { SecurityLoginPage } = require("../pages/SecurityLoginPage");
const { LoginPage } = require("../pages/LoginPage");
const { HomePage } = require("../pages/HomePage");
const { SearchPage } = require("../pages/SearchPage");
const { ProductPage } = require("../pages/ProductPage");
const { CartPage } = require("../pages/CartPage");
const { CheckoutPage } = require("../pages/CheckoutPage");
const { OrderConfirmationPage } = require("../pages/OrderConfirmationPage");
const { URL_FRAGMENTS } = require("../utils/constants");
const { testData } = require("../utils/testData");

test.describe("Kramp E-Commerce — end-to-end purchase flow", () => {
  test.beforeEach(async ({ page, context }) => {
    try {
      const session = await context.newCDPSession(page);
      const { windowId } = await session.send("Browser.getWindowForTarget");
      await session.send("Browser.setWindowBounds", {
        windowId,
        bounds: { windowState: "maximized" },
      });
    } catch {
      /** I am using these launch arguments to ensure the browser window 
opens maximized. This helps if the browser doesn't automatically 
 pick up the screen size on its own.*/
    }
  });

  test("logs in, searches, adds to cart, and places an order", async ({
    page,
  }) => {
    test.setTimeout(300_000);

    const securityLoginPage = new SecurityLoginPage(page);
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const searchPage = new SearchPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const orderConfirmationPage = new OrderConfirmationPage(page);

    // Opening shop (HTTP Basic Auth via config), accept cookies
    await securityLoginPage.open();
    await expect(page).toHaveURL(new RegExp(URL_FRAGMENTS.home));
    await securityLoginPage.acceptCookies();

    //I am using this to trigger the login. The second HTTP Basic Auth happens here, which is already handled by my config file.

    await securityLoginPage.clickLogin();
    await expect(page).toHaveURL(/qa-task-login\.demo\.kramp\.com/);

    // Application login

    await loginPage.login(testData.appUser.username, testData.appUser.password);

    // Verifying thr homepage is displayed and user is logged in

    await expect(page).toHaveURL(new RegExp(URL_FRAGMENTS.home));
    await expect(homePage.getLoginControl()).toBeHidden();
    await expect(homePage.getLoggedInIndicator()).toBeVisible();
    await expect(homePage.searchInput).toBeVisible();

    //  Searching for a commonly available product; and then verifying the results

    await homePage.searchForProduct(testData.search.query);
    await expect(page).toHaveURL(URL_FRAGMENTS.search);
    await searchPage.waitForResults();
    await expect(searchPage.getResults().first()).toBeVisible();

    //  Opening the first product; capture name and product number

    await searchPage.openFirstProduct();
    await expect(page).toHaveURL(URL_FRAGMENTS.product);
    await productPage.waitForProductDetails();
    await expect(productPage.getAddToCartButton()).toBeVisible();

    const productName = await productPage.getProductName();
    const productNumber = await productPage.getProductNumber();

    expect(productName.length).toBeGreaterThan(0);
    expect(productNumber.length).toBeGreaterThan(0);

    // Adding the item to cart (i have made the quantity forced to 1)
    await productPage.addToCart();

    // Open cart-> set quantity to 1; verifying the name, product number and quantity
    await productPage.openCart();
    await cartPage.waitForCart();
    await expect(page).toHaveURL(URL_FRAGMENTS.cart);
    await expect(cartPage.getLineForProduct(productNumber)).toBeVisible();

    await cartPage.setQuantityFor(
      productNumber,
      testData.cart.expectedQuantity,
    );

    const cartProductName = await cartPage.getProductNameFor(productNumber);
    const cartProductNumber = await cartPage.getProductNumberFor(productNumber);
    const cartQuantity = await cartPage.getQuantityFor(productNumber);

    expect(cartProductName.toLowerCase()).toContain(
      productName.slice(0, Math.min(12, productName.length)).toLowerCase(),
    );
    expect(cartProductNumber).toBe(productNumber);
    if (cartQuantity) {
      expect(cartQuantity).toBe(testData.cart.expectedQuantity);
    } else {
      expect(cartProductNumber.length).toBeGreaterThan(0);
    }

    const cartCount = await homePage.getCartCountText();
    if (cartCount) {
      expect(Number.parseInt(cartCount, 10)).toBeGreaterThanOrEqual(1);
    }

    // here going for the Checkout and submit th order when the demo enables confirmation

    await cartPage.proceedToCheckout();
    await checkoutPage.waitForCheckout();
    await expect(page).toHaveURL(URL_FRAGMENTS.checkout);
    await expect(checkoutPage.getCheckoutHeading()).toBeVisible();
    await expect(checkoutPage.getLineForProduct(productNumber)).toBeVisible();

    const checkoutQuantity = await checkoutPage.getQuantityFor(productNumber);
    if (checkoutQuantity) {
      expect(Number.parseInt(checkoutQuantity, 10)).toBeGreaterThanOrEqual(1);
    }
    console.log("I am inside ");
    await checkoutPage.completeCheckout();

    await orderConfirmationPage.waitForConfirmation();
    await expect(
      page.getByRole("heading", { name: "Dank u voor uw bestelling" }),
    ).toBeVisible();

    const confirmedProductNumber =
      await orderConfirmationPage.getProductNumberFor(productNumber);
    const confirmedQuantity =
      await orderConfirmationPage.getQuantityFor(productNumber);

    if (confirmedProductNumber) {
      expect(confirmedProductNumber).toBe(productNumber);
    }
    if (confirmedQuantity) {
      expect(confirmedQuantity).toBe(testData.cart.expectedQuantity);
    }

    await orderConfirmationPage.stayOnConfirmationPage();
  });
});
