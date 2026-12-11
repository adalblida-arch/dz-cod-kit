import { test } from "node:test";
import assert from "node:assert/strict";
import { createDeliveryCalculator } from "../src/delivery.js";

// Example fees for the test only; the library ships no prices.
const calculator = createDeliveryCalculator({
  16: { home: 400, office: 200 },
  9: { home: 600 },
  35: { home: 0, office: 0 },
});

test("returns exactly the fee the merchant configured", () => {
  assert.equal(calculator.getDeliveryFee(16, "home"), 400);
  assert.equal(calculator.getDeliveryFee(16, "office"), 200);
  assert.equal(calculator.getDeliveryFee("9"), 600); // home by default
  assert.deepEqual(calculator.configuredWilayas(), [9, 16, 35]);
});

test("a configured fee of 0 means free delivery, not a missing price", () => {
  assert.equal(calculator.getDeliveryFee(35, "home"), 0);
  assert.equal(calculator.hasDeliveryPrice(35, "home"), true);
});

test("a missing wilaya throws instead of falling back to a default", () => {
  assert.throws(
    () => calculator.getDeliveryFee(31, "home"),
    /No home delivery price configured for wilaya 31.*no default delivery prices/s,
  );
  assert.throws(
    () => calculator.calculateTotal({ productPrice: 1000, wilayaCode: 31 }),
    /No home delivery price configured for wilaya 31/,
  );
  assert.equal(calculator.hasDeliveryPrice(31, "home"), false);
});

test("a missing method for a configured wilaya also throws", () => {
  assert.throws(() => calculator.getDeliveryFee(9, "office"), /No office delivery price/);
});

test("calculateTotal adds product subtotal and delivery fee", () => {
  assert.deepEqual(
    calculator.calculateTotal({ productPrice: 2500, quantity: 2, wilayaCode: 9, method: "home" }),
    {
      wilayaCode: 9,
      method: "home",
      productPrice: 2500,
      quantity: 2,
      subtotal: 5000,
      deliveryFee: 600,
      total: 5600,
    },
  );
  assert.equal(calculator.calculateTotal({ productPrice: 1000, wilayaCode: 16 }).total, 1400);
});

test("rejects nonsense configuration and input", () => {
  assert.throws(() => createDeliveryCalculator(), TypeError);
  assert.throws(() => createDeliveryCalculator([]), TypeError);
  assert.throws(() => createDeliveryCalculator({ 16: { home: -1 } }), TypeError);
  assert.throws(() => createDeliveryCalculator({ 16: { home: "400" } }), TypeError);
  assert.throws(() => createDeliveryCalculator({ 16: { home: NaN } }), TypeError);
  assert.throws(() => createDeliveryCalculator({ 16: {} }), /at least one of/);
  assert.throws(() => createDeliveryCalculator({ 99: { home: 400 } }), RangeError);
  assert.throws(() => calculator.getDeliveryFee(16, "desk"), RangeError);
  assert.throws(() => calculator.getDeliveryFee(0), RangeError);
  assert.throws(
    () => calculator.calculateTotal({ productPrice: -5, wilayaCode: 16 }),
    TypeError,
  );
  assert.throws(
    () => calculator.calculateTotal({ productPrice: 100, quantity: 0, wilayaCode: 16 }),
    RangeError,
  );
  assert.throws(
    () => calculator.calculateTotal({ productPrice: 100, quantity: 1.5, wilayaCode: 16 }),
    RangeError,
  );
});
