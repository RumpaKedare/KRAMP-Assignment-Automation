const {
  PRODUCT_NUMBER,
  SEARCH_QUERY,
  DEFAULT_QUANTITY,
} = require("./constants");

/**
 * I am using this to store my test data. I prefer using environment
 * variables for CI builds, but I have set these defaults to match
 * the requirements of the assignment.
 */
const testData = {
  appUser: {
    username: process.env.APP_USERNAME || "assignment_demo",
    password: process.env.APP_PASSWORD || "Krampdemo123!",
  },

  // I am using this to decide what to search for. as there is no specific SKU in the assignment
  search: {
    query: PRODUCT_NUMBER || SEARCH_QUERY,
    productNumber: PRODUCT_NUMBER,
  },

  cart: {
    expectedQuantity: String(DEFAULT_QUANTITY),
  },
};

module.exports = { testData };
