import { isValidWilayaCode } from "./wilayas.js";

/**
 * Delivery pricing that the merchant configures in full.
 *
 * This module ships NO default delivery prices, on purpose: real fees
 * depend on the courier, the parcel and the contract the merchant has,
 * and a made-up default would quietly produce wrong totals. If a price
 * is missing, the calculator throws instead of guessing.
 *
 * Example shape (the amounts below are only an illustration of the shape,
 * not real courier prices — every merchant must pass their own):
 *
 *   createDeliveryCalculator({
 *     16: { home: 400, office: 200 },
 *     35: { home: 600, office: 400 },
 *   })
 */

export const DELIVERY_METHODS = Object.freeze(["home", "office"]);

function assertAmount(value, label) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${label} must be a finite number greater than or equal to 0.`);
  }
  return value;
}

function assertWilayaCode(code) {
  const numeric =
    typeof code === "string" && code.trim() !== "" ? Number(code) : code;
  if (!Number.isInteger(numeric) || !isValidWilayaCode(numeric)) {
    throw new RangeError(
      `Wilaya code must be a code in the bundled wilaya data, got ${JSON.stringify(code)}.`,
    );
  }
  return numeric;
}

function assertMethod(method) {
  if (!DELIVERY_METHODS.includes(method)) {
    throw new RangeError(
      `Delivery method must be one of ${DELIVERY_METHODS.join(", ")}, got ${JSON.stringify(method)}.`,
    );
  }
  return method;
}

/**
 * @param {Object<string, {home?:number, office?:number}>} prices
 *   Delivery fee per wilaya code and method, in Algerian dinars.
 *   A fee of 0 is allowed (the merchant really offers free delivery);
 *   a missing fee is an error, never a silent default.
 */
export function createDeliveryCalculator(prices) {
  if (prices === null || typeof prices !== "object" || Array.isArray(prices)) {
    throw new TypeError(
      "Delivery prices must be an object keyed by wilaya code, " +
        "for example { 16: { home: 400, office: 200 } } with your own amounts.",
    );
  }

  const table = new Map();
  for (const [rawCode, entry] of Object.entries(prices)) {
    const code = assertWilayaCode(rawCode);
    if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
      throw new TypeError(
        `Delivery prices for wilaya ${code} must be an object like { home: 400, office: 200 }.`,
      );
    }
    const clean = {};
    for (const method of DELIVERY_METHODS) {
      if (entry[method] !== undefined) {
        clean[method] = assertAmount(
          entry[method],
          `Delivery price for wilaya ${code} (${method})`,
        );
      }
    }
    if (Object.keys(clean).length === 0) {
      throw new TypeError(
        `Delivery prices for wilaya ${code} must define at least one of: home, office.`,
      );
    }
    table.set(code, Object.freeze(clean));
  }

  function getDeliveryFee(wilayaCode, method = "home") {
    const code = assertWilayaCode(wilayaCode);
    assertMethod(method);
    const entry = table.get(code);
    if (entry === undefined || entry[method] === undefined) {
      throw new Error(
        `No ${method} delivery price configured for wilaya ${code}. ` +
          "dz-cod-kit has no default delivery prices: pass the fee you actually " +
          "charge when you call createDeliveryCalculator().",
      );
    }
    return entry[method];
  }

  return Object.freeze({
    getDeliveryFee,

    /** True when a fee is configured for this wilaya and method. */
    hasDeliveryPrice(wilayaCode, method = "home") {
      const code = assertWilayaCode(wilayaCode);
      assertMethod(method);
      return table.get(code)?.[method] !== undefined;
    },

    /** Wilaya codes the merchant configured, sorted. */
    configuredWilayas() {
      return [...table.keys()].sort((a, b) => a - b);
    },

    /**
     * Product subtotal + delivery fee.
     *
     * @param {{productPrice:number, quantity?:number, wilayaCode:number,
     *          method?:"home"|"office"}} input
     */
    calculateTotal({ productPrice, quantity = 1, wilayaCode, method = "home" } = {}) {
      assertAmount(productPrice, "Product price");
      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new RangeError(`Quantity must be a positive integer, got ${JSON.stringify(quantity)}.`);
      }
      const code = assertWilayaCode(wilayaCode);
      const deliveryFee = getDeliveryFee(code, method);
      const subtotal = productPrice * quantity;
      return {
        wilayaCode: code,
        method,
        productPrice,
        quantity,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
      };
    },
  });
}
