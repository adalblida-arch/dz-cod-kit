import { listWilayas } from "./wilayas.js";
import { normalizeAlgerianMobile } from "./phone.js";

/** Escape a value for safe use in HTML text and in quoted attributes. */
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Format an amount the way it should read to an Algerian customer. */
export function formatDinar(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    throw new TypeError("Amount must be a finite number greater than or equal to 0.");
  }
  return `${amount.toLocaleString("en-US")} دينار جزائري`;
}

function requiredString(value, label) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(`${label} must be a non-empty string.`);
  }
  return value.trim();
}

function safeImageUrl(value) {
  const url = requiredString(value, "imageUrl");
  if (/[\s"'<>\\]/.test(url) || url.startsWith("//")) {
    throw new TypeError("imageUrl contains characters that are not allowed in a URL.");
  }
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url);
  if (scheme !== null && !["http", "https"].includes(scheme[1].toLowerCase())) {
    throw new TypeError(
      `imageUrl scheme "${scheme[1]}:" is not allowed; use https:, http:, or a relative path.`,
    );
  }
  return url;
}

/**
 * Generate one complete, self-contained Arabic RTL cash-on-delivery page.
 *
 * Honesty rules built in: no invented testimonials, no countdown, no
 * crossed-out "old price", and no claim that an order was received.
 * There is no backend here, so on submit the page either builds a
 * WhatsApp message to the number the merchant passed in, or simply
 * shows the customer a summary of what they typed. The page says so.
 *
 * Every merchant-supplied string is HTML-escaped, and the inline script
 * reads product details back from the DOM with textContent instead of
 * embedding them in JavaScript, so a product name cannot break out of
 * the page.
 *
 * @param {object} config
 * @param {string} config.productName
 * @param {number} config.price  Product price in Algerian dinars.
 * @param {string} [config.description]
 * @param {string} [config.shopName]
 * @param {string} [config.imageUrl]  https/http URL or a relative path.
 * @param {string} [config.deliveryNote]  The merchant's own delivery terms,
 *   in their own words. Nothing is shown when this is omitted.
 * @param {string} [config.whatsappNumber]  Algerian mobile number that
 *   receives the order message. Omit it to only show a summary.
 * @param {Array} [config.wilayas]  Override the bundled wilaya list,
 *   mainly for tests.
 * @returns {string} A full HTML document.
 */
export function generateLandingPage(config = {}) {
  if (config === null || typeof config !== "object") {
    throw new TypeError("generateLandingPage(config) needs a configuration object.");
  }
  const productName = requiredString(config.productName, "productName");
  const priceText = formatDinar(config.price);
  const description =
    config.description === undefined ? "" : requiredString(config.description, "description");
  const shopName =
    config.shopName === undefined ? "" : requiredString(config.shopName, "shopName");
  const deliveryNote =
    config.deliveryNote === undefined
      ? ""
      : requiredString(config.deliveryNote, "deliveryNote");
  const imageUrl = config.imageUrl === undefined ? "" : safeImageUrl(config.imageUrl);
  const whatsappDigits =
    config.whatsappNumber === undefined
      ? ""
      : normalizeAlgerianMobile(config.whatsappNumber).slice(1); // wa.me wants no "+"
  const wilayas = config.wilayas ?? listWilayas();
  if (!Array.isArray(wilayas) || wilayas.length === 0) {
    throw new TypeError("wilayas must be a non-empty array.");
  }

  const options = wilayas
    .map((wilaya) => {
      if (!Number.isInteger(wilaya?.code) || typeof wilaya?.name_ar !== "string") {
        throw new TypeError("Each wilaya needs an integer code and a name_ar string.");
      }
      return `        <option value="${wilaya.code}">${wilaya.code} - ${escapeHtml(wilaya.name_ar)}</option>`;
    })
    .join("\n");

  const howItWorks = whatsappDigits
    ? "عند الضغط على الزر سيتم تجهيز رسالة واتساب فيها معلوماتك، وترسلها أنت بنفسك إلى المتجر. هذه الصفحة وحدها لا تستقبل الطلبات ولا تحفظها."
    : "عند الضغط على الزر سيظهر لك ملخص معلوماتك فقط. هذه الصفحة وحدها لا تستقبل الطلبات ولا تحفظها ولا ترسلها إلى أي خادم.";

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(productName)}${shopName ? ` | ${escapeHtml(shopName)}` : ""}</title>
<style>
  body { font-family: system-ui, "Segoe UI", Tahoma, Arial, sans-serif; margin: 0; background: #f6f6f4; color: #1c1c1c; }
  main { max-width: 560px; margin: 0 auto; padding: 20px 16px 40px; }
  img.product { width: 100%; height: auto; border-radius: 12px; display: block; }
  h1 { font-size: 1.6rem; margin: 16px 0 8px; }
  .shop { color: #555; margin: 0; }
  .price { font-size: 1.4rem; font-weight: 700; margin: 12px 0; }
  .note { background: #fff; border: 1px solid #ddd; border-radius: 12px; padding: 12px 16px; }
  form { background: #fff; border: 1px solid #ddd; border-radius: 12px; padding: 16px; margin-top: 20px; }
  label { display: block; font-weight: 600; margin: 14px 0 6px; }
  input, select, textarea { width: 100%; box-sizing: border-box; padding: 10px; font: inherit; border: 1px solid #bbb; border-radius: 8px; }
  button { width: 100%; margin-top: 18px; padding: 12px; font: inherit; font-weight: 700; border: 0; border-radius: 8px; background: #0a7a42; color: #fff; cursor: pointer; }
  .error { color: #b00020; min-height: 1.2em; margin: 8px 0 0; }
  .how { color: #555; font-size: 0.92rem; }
  #summary { white-space: pre-wrap; background: #f0f7f2; border: 1px solid #bcd8c6; border-radius: 12px; padding: 12px 16px; margin-top: 16px; }
  #whatsapp-link { display: inline-block; margin-top: 12px; font-weight: 700; }
  [hidden] { display: none !important; }
</style>
</head>
<body>
<main>
${shopName ? `  <p class="shop">${escapeHtml(shopName)}</p>\n` : ""}${imageUrl ? `  <img class="product" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(productName)}">\n` : ""}  <h1 id="product-name">${escapeHtml(productName)}</h1>
${description ? `  <p>${escapeHtml(description)}</p>\n` : ""}  <p class="price">السعر: <span id="product-price">${escapeHtml(priceText)}</span></p>
  <p>الدفع عند الاستلام.</p>
${deliveryNote ? `  <p class="note">${escapeHtml(deliveryNote)}</p>\n` : ""}  <form id="order-form" novalidate${whatsappDigits ? ` data-whatsapp="${whatsappDigits}"` : ""}>
    <label for="customer-name">الاسم الكامل</label>
    <input id="customer-name" name="name" type="text" autocomplete="name" required>

    <label for="customer-phone">رقم الهاتف النقال</label>
    <input id="customer-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel"
           placeholder="05xxxxxxxx" required>

    <label for="customer-wilaya">الولاية</label>
    <select id="customer-wilaya" name="wilaya" required>
      <option value="">اختر الولاية</option>
${options}
    </select>

    <label for="customer-commune">البلدية</label>
    <input id="customer-commune" name="commune" type="text" required>

    <label for="customer-notes">ملاحظات (اختياري)</label>
    <textarea id="customer-notes" name="notes" rows="3"></textarea>

    <p class="error" id="form-error" role="alert"></p>
    <button type="submit">${whatsappDigits ? "تجهيز طلب عبر واتساب" : "عرض ملخص الطلب"}</button>
    <p class="how">${howItWorks}</p>
  </form>

  <div id="summary" hidden></div>
  <a id="whatsapp-link" href="#" target="_blank" rel="noopener" hidden>إرسال هذا الطلب عبر واتساب</a>
</main>
<script>
(function () {
  "use strict";
  var MOBILE = /^(?:\\+213|00213|0)([567]\\d{8})$/;
  var form = document.getElementById("order-form");
  var errorBox = document.getElementById("form-error");
  var summary = document.getElementById("summary");
  var whatsappLink = document.getElementById("whatsapp-link");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorBox.textContent = "";
    summary.hidden = true;
    whatsappLink.hidden = true;

    var name = document.getElementById("customer-name").value.trim();
    var phoneRaw = document.getElementById("customer-phone").value.replace(/[\\s().-]/g, "");
    var wilayaSelect = document.getElementById("customer-wilaya");
    var commune = document.getElementById("customer-commune").value.trim();
    var notes = document.getElementById("customer-notes").value.trim();
    var phone = MOBILE.exec(phoneRaw);

    if (!name) { errorBox.textContent = "من فضلك اكتب الاسم الكامل."; return; }
    if (!phone) {
      errorBox.textContent = "رقم الهاتف غير صحيح: اكتب رقما نقالا جزائريا يبدأ بـ 05 أو 06 أو 07 ويتكون من 10 أرقام.";
      return;
    }
    if (!wilayaSelect.value) { errorBox.textContent = "من فضلك اختر الولاية."; return; }
    if (!commune) { errorBox.textContent = "من فضلك اكتب البلدية."; return; }

    var wilayaName = wilayaSelect.options[wilayaSelect.selectedIndex].textContent.trim();
    var lines = [
      "طلب جديد - الدفع عند الاستلام",
      "المنتج: " + document.getElementById("product-name").textContent.trim(),
      "السعر: " + document.getElementById("product-price").textContent.trim(),
      "الاسم: " + name,
      "الهاتف: +213" + phone[1],
      "الولاية: " + wilayaName,
      "البلدية: " + commune
    ];
    if (notes) lines.push("ملاحظات: " + notes);
    var message = lines.join("\\n");

    summary.textContent = message;
    summary.hidden = false;

    var whatsapp = form.getAttribute("data-whatsapp");
    if (whatsapp) {
      whatsappLink.href = "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(message);
      whatsappLink.hidden = false;
    }
  });
})();
</script>
</body>
</html>
`;
}
