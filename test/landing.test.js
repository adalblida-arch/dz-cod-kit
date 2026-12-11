import { test } from "node:test";
import assert from "node:assert/strict";
import { generateLandingPage, escapeHtml, formatDinar } from "../src/landing.js";
import { listWilayas } from "../src/wilayas.js";

const base = { productName: "منتج مثال", price: 2500 };

test("generates a complete Arabic RTL document", () => {
  const html = generateLandingPage(base);
  assert.ok(html.startsWith("<!DOCTYPE html>"));
  assert.ok(html.includes('<html lang="ar" dir="rtl">'));
  assert.ok(html.includes('<meta charset="utf-8">'));
  assert.ok(html.includes("منتج مثال"));
  assert.ok(html.includes("2,500 دينار جزائري"));
  assert.ok(html.includes("الدفع عند الاستلام"));
});

test("the form has name, phone, every wilaya in the data, commune and notes", () => {
  const html = generateLandingPage(base);
  for (const id of [
    "customer-name",
    "customer-phone",
    "customer-wilaya",
    "customer-commune",
    "customer-notes",
  ]) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  const options = [...html.matchAll(/<option value="(\d+)">/g)].map((m) => Number(m[1]));
  assert.deepEqual(options, listWilayas().map((w) => w.code));
  assert.ok(options.length >= 58);
  assert.ok(html.includes("16 - الجزائر"));
});

test("escapes XSS in every merchant-supplied string", () => {
  const payload = '<script>alert("x")</script>';
  const html = generateLandingPage({
    productName: payload,
    price: 100,
    shopName: '"><img src=x onerror=alert(1)>',
    description: "a & b < c > d 'quoted'",
    deliveryNote: payload,
    imageUrl: "https://example.com/a.jpg?x=1&y=2",
  });
  assert.ok(!html.includes("<script>alert"));
  assert.ok(!html.includes("onerror=alert(1)>"));
  assert.ok(html.includes("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"));
  assert.ok(html.includes("a &amp; b &lt; c &gt; d &#39;quoted&#39;"));
  assert.ok(html.includes('src="https://example.com/a.jpg?x=1&amp;y=2"'));
  // The only <script> in the page is the generator's own form script.
  assert.equal(html.match(/<script>/g).length, 1);
});

test("escapeHtml covers the five dangerous characters", () => {
  assert.equal(escapeHtml(`&<>"'`), "&amp;&lt;&gt;&quot;&#39;");
  assert.equal(escapeHtml(null), "");
});

test("rejects dangerous image URLs, accepts https and relative paths", () => {
  for (const bad of [
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "//evil.example/x.jpg",
    'https://example.com/"onerror="x',
  ]) {
    assert.throws(() => generateLandingPage({ ...base, imageUrl: bad }), TypeError, bad);
  }
  assert.ok(generateLandingPage({ ...base, imageUrl: "./photo.jpg" }).includes("./photo.jpg"));
});

test("without a WhatsApp number it only shows a summary, and says so", () => {
  const html = generateLandingPage(base);
  assert.ok(!html.includes('data-whatsapp="')); // no number on the form
  assert.ok(html.includes("لا تستقبل الطلبات"));
  assert.ok(html.includes("عرض ملخص الطلب"));
});

test("with a WhatsApp number it builds a wa.me message for that number", () => {
  const html = generateLandingPage({ ...base, whatsappNumber: "0551 23 45 67" });
  assert.ok(html.includes('data-whatsapp="213551234567"'));
  assert.ok(html.includes("https://wa.me/"));
  assert.ok(html.includes("encodeURIComponent(message)"));
  assert.ok(html.includes("لا تستقبل الطلبات ولا تحفظها"));
});

test("the page validates the phone itself and invents no sales pressure", () => {
  const html = generateLandingPage(base);
  assert.ok(html.includes("([567]\\d{8})")); // same mobile rule as src/phone.js
  assert.ok(html.includes("رقم الهاتف غير صحيح"));
  for (const fake of ["countdown", "شهادة", "تبقى", "خصم", "<del>", "<s>"]) {
    assert.ok(!html.includes(fake), fake);
  }
});

test("rejects missing or invalid configuration", () => {
  assert.throws(() => generateLandingPage(), TypeError);
  assert.throws(() => generateLandingPage({ price: 100 }), /productName/);
  assert.throws(() => generateLandingPage({ productName: "  ", price: 100 }), TypeError);
  assert.throws(() => generateLandingPage({ productName: "x", price: -1 }), TypeError);
  assert.throws(() => generateLandingPage({ productName: "x", price: "100" }), TypeError);
  assert.throws(
    () => generateLandingPage({ ...base, whatsappNumber: "021123456" }),
    /Not an Algerian mobile number/,
  );
});

test("formatDinar writes the currency in full", () => {
  assert.equal(formatDinar(3000), "3,000 دينار جزائري");
  assert.equal(formatDinar(0), "0 دينار جزائري");
  assert.throws(() => formatDinar(-1), TypeError);
});
