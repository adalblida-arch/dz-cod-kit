// Run with: node examples/generate-landing-page.js
// Writes examples/landing-page.html next to this file.
//
// The product, the price and the WhatsApp number below are EXAMPLE values.
// Replace all of them with your own before publishing anything. The
// generated page has no backend: it prepares a WhatsApp message that the
// customer sends themselves, and it says so on the page.

import { writeFileSync } from "node:fs";
import { generateLandingPage } from "../src/index.js";

const html = generateLandingPage({
  shopName: "متجر مثال",
  productName: "منتج مثال",
  description: "وصف صادق ومختصر للمنتج يكتبه التاجر بنفسه: المقاسات، المادة، وما يصل الزبون فعلا.",
  price: 2500, // EXAMPLE price — replace it with your real price
  deliveryNote: "سعر التوصيل يحدده التاجر حسب الولاية، ويؤكده معك عند الاتصال.",
  whatsappNumber: "0551234567", // EXAMPLE number — replace it with the shop number
});

const output = new URL("./landing-page.html", import.meta.url);
writeFileSync(output, html, "utf8");
console.log(`Wrote ${output.pathname} (${html.length} characters)`);
console.log("Open it in a browser, check every word, then host it as a static file.");
