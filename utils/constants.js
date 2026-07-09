/**
 * I am using this file to store my project settings.
 * I prefer using env variables here so we can switch environments
 * without needing to change the actual code.
 */

const BASE_URL =
  process.env.BASE_URL || "https://qa-task.demo.kramp.com/shop-nl/nl";

/** Shop path used with page.goto (baseURL alone + '/' lands on site root). */
const BASE_PATH = process.env.BASE_PATH || "/shop-nl/nl";

/** HTTP Basic Auth (applied via playwright.config.js httpCredentials). */
const HTTP_AUTH = {
  username: process.env.HTTP_USERNAME || "feature-demo",
  password: process.env.HTTP_PASSWORD || "demo",
};

/**
 * I am using this to set a specific product number for my tests.
 * If I leave it empty, the suite will search by keyword instead.
 */
const PRODUCT_NUMBER = process.env.PRODUCT_NUMBER || "";

/**
 * I am using this as a fallback search term. If I don't have a specific
 * product number to look up, I'll just use this common keyword instead.
 */

const SEARCH_QUERY = process.env.SEARCH_QUERY || "filter";

const DEFAULT_QUANTITY = 1;

const URL_FRAGMENTS = {
  home: "/shop-nl/nl",
  login: /qa-task-login|login|sign-?in|account|auth/i,
  search: /\/search\//i,
  product: /\/p\//i,
  cart: /shopping-cart/i,
  checkout: /\/checkout/i,
  confirmation: /confirm|thank|success|bedankt|orderbevestiging|geplaatst/i,
};

module.exports = {
  BASE_URL,
  BASE_PATH,
  HTTP_AUTH,
  PRODUCT_NUMBER,
  SEARCH_QUERY,
  DEFAULT_QUANTITY,
  URL_FRAGMENTS,
};
