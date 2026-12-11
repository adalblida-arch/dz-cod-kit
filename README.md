# dz-cod-kit

> أدوات مفتوحة المصدر للتجارة الإلكترونية في الجزائر: بيانات الولايات التسع والستين، التحقق من أرقام الهاتف الجزائرية، حاسبة توصيل يهيّئها التاجر بأسعاره هو، مولّد صفحة هبوط للدفع عند الاستلام بالعربية (RTL)، ومتتبّع طلبات يصدّر CSV. المشروع منشور الآن على GitHub، بلا CI حالياً.

Open-source building blocks for Algerian e-commerce, in plain JavaScript (ESM) with zero dependencies: the 69 wilayas, Algerian phone validation, a delivery calculator the merchant configures with their own prices, an Arabic RTL cash-on-delivery (COD) landing-page generator, and a CSV order tracker.

**Status: published on GitHub.** Version 0.1.0 is available in this public repository. There is no package-registry release today and no CI workflow is currently included, so install it directly from GitHub and test it with your own data before depending on it.

Documentation: [العربية](README.ar.md) · [Français](README.fr.md)

## Why

Selling online in Algeria usually means cash on delivery, an order form with a wilaya selector, a phone number that must actually be reachable, delivery fees that differ by wilaya and by delivery mode, and a spreadsheet to follow orders. Most generic e-commerce stacks do not model any of that, so the same small pieces get rewritten — often with a wilaya list copied from somewhere, out of date, or missing the newer wilayas.

dz-cod-kit packages those pieces once, with no dependencies, so a developer or a merchant can drop them into a static page or a small Node project and keep control of the parts that are theirs — above all, their delivery prices. This project does not ship delivery prices and does not claim to know what any delivery company charges: the merchant enters the prices they actually use.

## Features

- **69 wilayas** — look up a wilaya by code, list all of them, and search by name.
- **Algerian phone handling** — validate an Algerian mobile number and normalize numbers written in local or international form to one consistent format.
- **Merchant-configured delivery calculator** — you provide your own fees per wilaya and delivery mode; the calculator only does the arithmetic and the lookup. No built-in prices, no assumed carrier tariffs.
- **Arabic RTL COD landing-page generator** — produce a self-contained Arabic, right-to-left landing page with an order form from a product description.
- **CSV order tracker** — record orders, update their status, and export CSV you can open in a spreadsheet.
- **Zero dependencies, ESM** — plain JavaScript modules, usable in modern browsers and in Node.

> **Data note (2026):** codes 1-69 follow Law 26-06 and Presidential Decree 26-206 in Algeria's Official Journal; sources are in [docs/DATA-SOURCES.md](docs/DATA-SOURCES.md). Some delivery companies may still run on 58 codes, so check your carrier before using codes 59-69 in production.

## Installation

The project is published on GitHub. Install it directly from GitHub:

```bash
npm install git+https://github.com/adalblida-arch/dz-cod-kit.git
```

Or clone it and import the modules from your checkout:

```bash
git clone https://github.com/adalblida-arch/dz-cod-kit.git
```

There is no published registry package at this stage, so do not rely on a bare package name until a release announces one.

### In a plain browser (no bundler)

The core in `src/` imports only relative modules — no Node built-ins — so copy `src/` next to your page and import it directly:

```html
<script type="module">
  import { listWilayas, createOrderTracker } from "./src/index.js";
  console.log(listWilayas().length); // 69
</script>
```

A bare `"dz-cod-kit"` import still needs Node, a bundler, or an import map; that is how browsers work, not a dependency of this project. Order ids use Web Crypto (`crypto.randomUUID()`, with a `getRandomValues()` fallback).

## Usage

### Wilayas

```js
import { getWilayaByCode, listWilayas, searchWilayas } from "dz-cod-kit";

const algiers = getWilayaByCode(16);
console.log(algiers);

const all = listWilayas();
console.log(all.length); // 69

const matches = searchWilayas("بليدة");
console.log(matches);
```

### Algerian phone numbers

```js
import { validateAlgerianMobile, normalizeAlgerianMobile } from "dz-cod-kit";

// Use a real number from your order form here; this is only a shape example.
const input = PHONE_FROM_ORDER_FORM;

if (validateAlgerianMobile(input).valid) {
  const normalized = normalizeAlgerianMobile(input);
  console.log(normalized);
} else {
  console.log("Please check the phone number.");
}
```

Validation checks the form of the number. It cannot tell you whether a number is in service or who it belongs to.

### Delivery calculator (your prices, not ours)

```js
import { createDeliveryCalculator } from "dz-cod-kit";

// Enter the fees YOU charge. dz-cod-kit ships no delivery prices.
const calculator = createDeliveryCalculator({
  16: { home: YOUR_HOME_FEE_FOR_WILAYA_16, office: YOUR_OFFICE_FEE_FOR_WILAYA_16 },
  9: { home: YOUR_HOME_FEE_FOR_WILAYA_9, office: YOUR_OFFICE_FEE_FOR_WILAYA_9 },
});

const fee = calculator.getDeliveryFee(16, "home");
const total = calculator.calculateTotal({
  productPrice: YOUR_PRODUCT_PRICE,
  quantity: 1,
  wilayaCode: 16,
  method: "home",
});

console.log(fee, total);
```

If a wilaya or mode is not in your configuration, treat that as "not served / ask the merchant" in your interface rather than guessing a fee.

### Arabic RTL COD landing page

```js
import { generateLandingPage } from "dz-cod-kit";

const html = generateLandingPage({
  productName: "اسم المنتج",
  description: "وصف صادق ومختصر للمنتج",
  price: YOUR_PRODUCT_PRICE,
  shopName: "اسم المتجر",
  whatsappNumber: YOUR_SHOP_PHONE,
  // Delivery fees, if shown, come from your own configuration above.
});

// Write `html` to a .html file and host it wherever you host static pages.
```

Review the generated page before using it: check the product description, the price you entered, and how the order form sends orders to you. The generator does not collect orders by itself and makes no promise about sales.

### Order tracker with CSV export

```js
import { createOrderTracker } from "dz-cod-kit";

const tracker = createOrderTracker();

tracker.add({
  customerName: "اسم الزبون",
  phone: CUSTOMER_PHONE_AS_CONFIRMED,
  wilayaCode: 16,
  product: "اسم المنتج",
  quantity: 1,
  total: YOUR_ORDER_TOTAL,
  status: "new",
});

const csv = tracker.exportCSV();
console.log(csv);
```

Orders contain personal data (names and phone numbers). Keep exported CSV files private, share them only with people who need them to fulfil the order, and delete what you no longer need.

## What this project is not

- It is not a delivery company and it does not provide delivery prices.
- It is not a payment service; cash on delivery happens between the merchant, the courier, and the customer.
- It does not guarantee sales, traffic, or income.
- It is early software with no CI currently included: test it with your own data before depending on it.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Corrections to wilaya data are especially welcome — please cite a reliable source in your issue or pull request.

## Security

See [SECURITY.md](SECURITY.md). Please do not put real customer names, phone numbers, or orders in public issues.

## License

MIT — see [LICENSE](LICENSE).

---

## Paid services (separate from this open-source project)

This library is free and open source under the MIT license, and you do not need to buy anything to use it. Separately, NexoraVario offers done-for-you COD landing pages for merchants who would rather not build their own:

- 1 landing page: 3000 دينار جزائري
- 5 landing pages: 12500 دينار جزائري
- 10 landing pages: 20000 دينار جزائري

- Example landing page: https://nexoravario.github.io/samples/cod-landing-ar.html
- Website: https://nexoravario.github.io
- Landing pages: https://www.facebook.com/profile.php?id=61597573190597
- Services: https://www.facebook.com/profile.php?id=61596931025117

Buying a service is optional and is not required for support with bugs in this repository; please use issues for the open-source code.
