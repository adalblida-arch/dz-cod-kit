import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createOrder,
  createOrderTracker,
  transitionOrder,
  canTransition,
  ordersToCSV,
  ordersFromCSV,
} from "../src/orders.js";

const input = {
  customerName: "زبون مثال",
  phone: "0551 23 45 67",
  wilayaCode: 9,
  commune: "أولاد يعيش",
  product: "منتج مثال",
  quantity: 2,
  total: 5600,
};

test("createOrder validates and normalizes", () => {
  const order = createOrder(input);
  assert.equal(order.status, "new");
  assert.equal(order.phone, "+213551234567");
  assert.equal(order.notes, "");
  assert.ok(order.id.length > 0);
  assert.ok(!Number.isNaN(Date.parse(order.createdAt)));
  assert.notEqual(createOrder(input).id, order.id);
});

test("createOrder rejects bad phones, wilayas, totals and statuses", () => {
  assert.throws(() => createOrder({ ...input, phone: "021123456" }), /mobile/);
  assert.throws(() => createOrder({ ...input, wilayaCode: 999 }), RangeError);
  assert.throws(() => createOrder({ ...input, quantity: 0 }), RangeError);
  assert.throws(() => createOrder({ ...input, total: -1 }), TypeError);
  assert.throws(() => createOrder({ ...input, status: "paid" }), RangeError);
  assert.throws(() => createOrder({ ...input, customerName: " " }), TypeError);
});

test("only real status transitions are allowed", () => {
  assert.equal(canTransition("new", "confirmed"), true);
  assert.equal(canTransition("new", "delivered"), false);
  assert.equal(canTransition("cancelled", "new"), false);

  let order = createOrder(input);
  for (const status of ["confirmed", "shipped", "delivered"]) {
    order = transitionOrder(order, status);
  }
  assert.equal(order.status, "delivered");
  assert.equal(transitionOrder(order, "returned").status, "returned");

  assert.throws(() => transitionOrder(createOrder(input), "shipped"), /cannot go from "new" to "shipped"/);
  const cancelled = transitionOrder(createOrder(input), "cancelled");
  assert.throws(() => transitionOrder(cancelled, "confirmed"), /final status/);
  assert.throws(() => transitionOrder(createOrder(input), "paid"), RangeError);
});

test("transitionOrder does not mutate the original order", () => {
  const order = createOrder(input);
  transitionOrder(order, "confirmed");
  assert.equal(order.status, "new");
});

test("the tracker adds, filters, updates and summarizes", () => {
  const tracker = createOrderTracker();
  const first = tracker.add(input);
  const second = tracker.add({ ...input, customerName: "زبون ثان", wilayaCode: 16 });
  tracker.updateStatus(first.id, "confirmed");
  tracker.updateStatus(second.id, "cancelled");

  assert.equal(tracker.list().length, 2);
  assert.deepEqual(tracker.list("confirmed").map((o) => o.id), [first.id]);
  assert.equal(tracker.get(first.id).status, "confirmed");
  assert.equal(tracker.get("missing"), null);
  assert.deepEqual(tracker.summary(), {
    new: 0,
    confirmed: 1,
    shipped: 0,
    delivered: 0,
    returned: 0,
    cancelled: 1,
  });
  assert.throws(() => tracker.updateStatus("missing", "confirmed"), /No order/);
  assert.throws(() => tracker.add({ ...input, id: first.id }), /already exists/);
  assert.throws(() => tracker.list("paid"), RangeError);
});

test("CSV round-trips commas, quotes, line breaks and Arabic", () => {
  const tracker = createOrderTracker();
  tracker.add({
    ...input,
    id: "order-1",
    createdAt: "2026-12-11T10:00:00.000Z",
    customerName: 'اسم, فيه "فاصلة" واقتباس',
    notes: "سطر أول\nسطر ثان، مع فاصلة",
  });
  tracker.add({ ...input, id: "order-2", createdAt: "2026-12-11T11:00:00.000Z" });

  const csv = tracker.exportCSV();
  assert.ok(csv.startsWith("id,createdAt,status,customerName,phone,"));
  assert.ok(csv.includes('""فاصلة""')); // doubled quotes, RFC 4180

  const restored = createOrderTracker();
  restored.importCSV(csv);
  assert.deepEqual(restored.list(), tracker.list());
});

test("CSV import validates rows and refuses duplicates or missing columns", () => {
  const csv = ordersToCSV([createOrder({ ...input, id: "a" })]);
  assert.equal(ordersFromCSV(csv)[0].id, "a");
  assert.equal(ordersFromCSV(`\ufeff${csv}`)[0].id, "a"); // spreadsheet BOM

  const tracker = createOrderTracker();
  tracker.importCSV(csv);
  assert.throws(() => tracker.importCSV(csv), /already exists/);

  assert.throws(() => ordersFromCSV("id,status\na,new\n"), /missing column/);
  assert.throws(() => ordersFromCSV(""), /empty/);
  assert.throws(
    () => ordersFromCSV(csv.replace("+213551234567", "not-a-phone")),
    /CSV row 2 is not a valid order/,
  );
  assert.throws(() => ordersFromCSV('id\n"never closed'), /never closed/);
});

test("an empty tracker still exports a header-only CSV", () => {
  const csv = createOrderTracker().exportCSV();
  assert.deepEqual(ordersFromCSV(csv), []);
});
