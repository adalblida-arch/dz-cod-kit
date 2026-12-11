// Run with: node examples/basic.js
//
// Every amount in this file is an EXAMPLE value chosen only to show the
// shape of the configuration. dz-cod-kit ships no delivery prices: replace
// these numbers with the fees you actually charge before using any of it.

import {
  listWilayas,
  getWilayaByCode,
  searchWilayas,
  normalizeAlgerianMobile,
  createDeliveryCalculator,
  createOrderTracker,
  formatDinar,
} from "../src/index.js";

console.log(`Wilayas in the data file: ${listWilayas().length}`);
console.log("Wilaya 16:", getWilayaByCode(16));
console.log('Search "بليده" (without the ta marbuta):', searchWilayas("بليده"));
console.log('Search "bejaia" (without accents):', searchWilayas("bejaia"));

// Example number, written the way customers often type it.
console.log("Normalized phone:", normalizeAlgerianMobile("0551 23 45 67"));

const delivery = createDeliveryCalculator({
  // EXAMPLE fees only — the merchant replaces these with their own.
  16: { home: 400, office: 200 },
  9: { home: 600, office: 400 },
});

const quote = delivery.calculateTotal({
  productPrice: 2500, // example product price
  quantity: 2,
  wilayaCode: 9,
  method: "home",
});
console.log(
  `Subtotal ${formatDinar(quote.subtotal)} + delivery ${formatDinar(quote.deliveryFee)}` +
    ` = ${formatDinar(quote.total)}`,
);

try {
  delivery.getDeliveryFee(31, "home"); // not configured above
} catch (error) {
  console.log("Missing price, no guessing:", error.message);
}

const tracker = createOrderTracker();
const order = tracker.add({
  customerName: "زبون مثال",
  phone: "0551 23 45 67", // example number
  wilayaCode: 9,
  commune: "أولاد يعيش",
  product: "منتج مثال",
  quantity: quote.quantity,
  total: quote.total,
  notes: "الاتصال قبل التوصيل",
});
tracker.updateStatus(order.id, "confirmed");
tracker.updateStatus(order.id, "shipped");

console.log("Order summary:", tracker.summary());
console.log("CSV export:");
console.log(tracker.exportCSV());
