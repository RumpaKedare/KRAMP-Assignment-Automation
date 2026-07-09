# Playwright E-Commerce Automation Framework

This project is my solution for the Playwright automation assignment. It automates the complete purchase flow on the Kramp QA demo shop using Playwright with JavaScript and the Page Object Model (POM).

**Base URL:** `https://qa-task.demo.kramp.com/shop-nl/nl`

---

## Installation

Clone the project and install the dependencies.

```bash
cd kramp-automation
npm install
npx playwright install chromium
```

If needed, you can create a `.env` file in the project root to override the default values used by the framework.

| Variable                          | Purpose                                | Default                             |
| --------------------------------- | -------------------------------------- | ----------------------------------- |
| `BASE_URL`                        | Application URL                        | Kramp QA NL shop                    |
| `HTTP_USERNAME` / `HTTP_PASSWORD` | HTTP Basic Authentication              | `feature-demo` / `demo`             |
| `APP_USERNAME` / `APP_PASSWORD`   | Application login                      | `assignment_demo` / `Krampdemo123!` |
| `SEARCH_QUERY`                    | Product search keyword                 | `filter`                            |
| `PRODUCT_NUMBER`                  | Search using a specific product number | _(optional)_                        |

---

## Running the tests

To run the test suite:

```bash
npm test
```

Other useful commands:

```bash
npm run test:headed
npm run test:ui
npm run test:debug
npm run report
```

The HTTP Basic Authentication is handled through `httpCredentials` in `playwright.config.js`, so there is no need to automate the browser authentication popup.

---

## Project structure

```
KRAMP-AUTOMATION/
├── pages/
│   ├── BasePage.js
│   ├── SecurityLoginPage.js
│   ├── HomePage.js
│   ├── LoginPage.js
│   ├── SearchPage.js
│   ├── ProductPage.js
│   ├── CartPage.js
│   ├── CheckoutPage.js
│   └── OrderConfirmationPage.js
├── tests/
│   └── ecommerce.spec.js
├── utils/
│   ├── constants.js
│   └── testData.js
└── env.example
├── fixtures/
├── playwright.config.js
├── package.json
└── README.md
```

---

## Design choices

I decided to use the Page Object Model because it keeps the tests clean and makes the code easier to maintain. All page-specific locators and actions are inside the page classes, while the test file only contains the actual test flow and assertions.

I tried to use Playwright's recommended locators like `getByRole()`, `getByTestId()`, and `getByLabel()` whenever possible instead of relying on CSS selectors or XPath.

I also avoided using `waitForTimeout()`. Instead, I used Playwright's built-in waiting methods like `expect()`, `waitFor()`, and `waitForLoadState()` to make the tests more reliable.

Environment variables are supported so that credentials or URLs can be changed without modifying the code.

---

## Test flow

The automated test performs the following steps:

1. Open the application.
2. Handle HTTP Basic Authentication.
3. Accept the cookie banner.
4. Log in with the provided application credentials.
5. Verify that the user is logged in.
6. Search for a product.
7. Open the first product from the search results.
8. Store the product name and product number.
9. Add the product to the cart.
10. Verify the product details in the cart.
11. Proceed to checkout.
12. Place the order.
13. Verify the order confirmation details.

---

## Assumptions

A few assumptions I made while building the framework:

- The tests always start from the Dutch shop (`/shop-nl/nl`).
- Cookie consent is displayed through OneTrust.
- The provided demo account has permission to place orders.
- The first search result is used for the test.
- The same product information should appear on the Product page, Cart page, and Order Confirmation page.
- Sometimes the shared demo environment doesn't allow the final order to be completed. In that case, the test still verifies everything up to the point where the application allows it.

---

## Future improvements

If I had more time, I would probably:

- Add custom Playwright fixtures for page objects.
- Improve locator stability by using more `data-testid` attributes.
- Add API calls to prepare test data before running the UI tests.
- Separate smoke tests from the full regression flow.
- Add the project to a CI pipeline.

---

## Issues Found

While doing the manual as well running my automated tests the issues I cae across:

- When i chose the country as "United Kingdom" and navigating to different page would log me off and reset me back to Netherlands. I tried a lot but it kept happening.
- When an item is added to the cart, clicking the Cart icon again increases the quantity by 1 each time. Sometimes, even if the quantity is manually changed back to 1, the price is not updated correctly after clicking Checkout. Instead, the checkout page still shows the total price for the previous (higher) quantity rather than the updated quantity of 1.

## END
