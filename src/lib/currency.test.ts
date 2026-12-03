import test from "node:test";
import assert from "node:assert/strict";
import { formatPrice, RATES, type CurrencyCode } from "./currency";

test("every display currency has a usable symbol and positive conversion rate", () => {
  for (const [code, currency] of Object.entries(RATES)) {
    assert.ok(currency.symbol.trim(), `${code} needs a symbol`);
    assert.ok(currency.rate > 0, `${code} needs a positive rate`);
  }
});

test("new whole-number currencies use thousands separators for legibility", () => {
  assert.equal(formatPrice(100, "JPY" satisfies CurrencyCode), "¥19,100");
  assert.equal(formatPrice(100, "KES" satisfies CurrencyCode), "KSh16,400");
});

test("existing decimal formatting remains unchanged below 100", () => {
  assert.equal(formatPrice(10, "USD"), "$12.70");
});
