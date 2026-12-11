# dz-cod-kit

أدوات مفتوحة المصدر للتجارة الإلكترونية في الجزائر، بلغة JavaScript صافية (ESM) وبلا أي تبعيات: 69 ولاية، التحقق من أرقام الهاتف الجزائرية، حاسبة توصيل يهيّئها التاجر بأسعاره هو، مولّد صفحة هبوط للدفع عند الاستلام بالعربية (من اليمين إلى اليسار)، ومتتبّع طلبات يصدّر CSV.

**الحالة: منشور على GitHub.** الإصدار 0.1.0 متاح في هذا المستودع العام. لا يوجد اليوم إصدار في سجل حزم، ولا يتضمن المستودع حالياً CI؛ ثبّته مباشرة من GitHub واختبره ببياناتك قبل الاعتماد عليه.

التوثيق: [English](README.md) · [Français](README.fr.md)

## لماذا؟

البيع على الإنترنت في الجزائر يعني غالباً الدفع عند الاستلام، واستمارة طلب فيها اختيار الولاية، ورقم هاتف يجب أن يكون قابلاً للاتصال فعلاً، ورسوم توصيل تختلف حسب الولاية وحسب طريقة التوصيل، وجدولاً لمتابعة الطلبات. أغلب أدوات التجارة الإلكترونية العامة لا تنمذج شيئاً من هذا، فيُعاد كتابة القطع الصغيرة نفسها مراراً — وغالباً بقائمة ولايات منسوخة من مكان ما، قديمة أو ناقصة الولايات الجديدة.

يجمع dz-cod-kit هذه القطع مرة واحدة، بلا تبعيات، ليستطيع المطوّر أو التاجر إدخالها في صفحة ثابتة أو مشروع Node صغير، مع بقاء التحكم بيده في ما يخصه — وقبل كل شيء أسعار توصيله. هذا المشروع لا يتضمن أسعار توصيل ولا يدّعي معرفة ما تفرضه أي شركة توصيل: التاجر يُدخل الأسعار التي يستعملها فعلاً.

## المميزات

- **69 ولاية** — البحث عن ولاية برقمها، سردها كلها، والبحث بالاسم.
- **معالجة أرقام الهاتف الجزائرية** — التحقق من رقم هاتف نقال جزائري وتوحيد صيغة الأرقام المكتوبة بالصيغة المحلية أو الدولية.
- **حاسبة توصيل يهيّئها التاجر** — أنت تقدّم رسومك حسب الولاية وطريقة التوصيل؛ الحاسبة تقوم فقط بالبحث والحساب. لا أسعار مدمجة ولا تعريفات مفترضة لأي ناقل.
- **مولّد صفحة هبوط عربية للدفع عند الاستلام** — إنتاج صفحة عربية من اليمين إلى اليسار، قائمة بذاتها، فيها استمارة طلب، انطلاقاً من وصف المنتج.
- **متتبّع طلبات CSV** — تسجيل الطلبات، تحديث حالتها، وتصدير CSV يُفتح في جدول بيانات.
- **صفر تبعيات، ESM** — وحدات JavaScript صافية، تعمل في المتصفحات الحديثة وفي Node.

> **ملاحظة بيانات (2026):** الأكواد 1-69 وفق القانون 26-06 والمرسوم الرئاسي 26-206 في الجريدة الرسمية؛ المصادر في [docs/DATA-SOURCES.md](docs/DATA-SOURCES.md). بعض شركات التوصيل قد لا تزال على 58 كوداً، فتحقق من شركتك قبل استعمال 59-69 فعلياً.

## التثبيت

المشروع منشور على GitHub. ثبّته مباشرة من GitHub:

```bash
npm install git+https://github.com/adalblida-arch/dz-cod-kit.git
```

أو انسخه واستورد الوحدات من نسختك:

```bash
git clone https://github.com/adalblida-arch/dz-cod-kit.git
```

لا توجد حزمة منشورة في سجل في هذه المرحلة، فلا تعتمد على اسم حزمة مجرد حتى يُعلن إصدارٌ عنه.

### في متصفح عادي (بلا bundler)

القلب في `src/` يستورد وحدات نسبية فقط — بلا أي وحدات Node — فانسخ `src/` بجانب صفحتك واستورده مباشرة:

```html
<script type="module">
  import { listWilayas, createOrderTracker } from "./src/index.js";
  console.log(listWilayas().length); // 69
</script>
```

الاستيراد بالاسم المجرد `"dz-cod-kit"` ما يزال يحتاج Node أو bundler أو import map؛ هذه طريقة عمل المتصفحات، لا تبعية في المشروع. معرّفات الطلبات تستعمل Web Crypto (`crypto.randomUUID()` مع بديل `getRandomValues()`).

## الاستعمال

### الولايات

```js
import { getWilayaByCode, listWilayas, searchWilayas } from "dz-cod-kit";

const algiers = getWilayaByCode(16);
console.log(algiers);

const all = listWilayas();
console.log(all.length); // 69

const matches = searchWilayas("بليدة");
console.log(matches);
```

### أرقام الهاتف الجزائرية

```js
import { validateAlgerianMobile, normalizeAlgerianMobile } from "dz-cod-kit";

// ضع هنا رقماً حقيقياً من استمارة الطلب؛ هذا مجرد مثال على الشكل.
const input = PHONE_FROM_ORDER_FORM;

if (validateAlgerianMobile(input).valid) {
  const normalized = normalizeAlgerianMobile(input);
  console.log(normalized);
} else {
  console.log("تأكد من رقم الهاتف من فضلك.");
}
```

التحقق يفحص صيغة الرقم فقط. لا يستطيع أن يخبرك إن كان الرقم في الخدمة أو لمن يعود.

### حاسبة التوصيل (أسعارك أنت، لا أسعارنا)

```js
import { createDeliveryCalculator } from "dz-cod-kit";

// أدخل الرسوم التي تفرضها أنت. dz-cod-kit لا يتضمن أي أسعار توصيل.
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

إذا لم تكن ولاية أو طريقة توصيل في تهيئتك، عاملها في واجهتك على أنها «غير مخدومة / اسأل التاجر» بدل تخمين رسم.

### صفحة هبوط عربية للدفع عند الاستلام

```js
import { generateLandingPage } from "dz-cod-kit";

const html = generateLandingPage({
  productName: "اسم المنتج",
  description: "وصف صادق ومختصر للمنتج",
  price: YOUR_PRODUCT_PRICE,
  shopName: "اسم المتجر",
  whatsappNumber: YOUR_SHOP_PHONE,
  // رسوم التوصيل، إن عُرضت، تأتي من تهيئتك أنت أعلاه.
});

// اكتب html في ملف .html واستضفه حيث تستضيف الصفحات الثابتة.
```

راجع الصفحة المولّدة قبل استعمالها: تحقق من وصف المنتج، والسعر الذي أدخلته، وكيف ترسل استمارة الطلب الطلبات إليك. المولّد لا يجمع الطلبات بنفسه ولا يعد بأي مبيعات.

### متتبّع الطلبات مع تصدير CSV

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

الطلبات تحتوي بيانات شخصية (أسماء وأرقام هاتف). احتفظ بملفات CSV المصدّرة خاصة، ولا تشاركها إلا مع من يحتاجها لتنفيذ الطلب، واحذف ما لم تعد تحتاجه.

## ما ليس هذا المشروع

- ليس شركة توصيل ولا يقدّم أسعار توصيل.
- ليس خدمة دفع؛ الدفع عند الاستلام يتم بين التاجر والناقل والزبون.
- لا يضمن مبيعات ولا زيارات ولا دخلاً.
- برمجية مبكرة بلا CI حالياً: اختبرها ببياناتك قبل الاعتماد عليها.

## المساهمة

انظر [CONTRIBUTING.md](CONTRIBUTING.md) و[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). تصحيحات بيانات الولايات مرحّب بها خاصة — اذكر مصدراً موثوقاً في الـ issue أو طلب السحب.

## الأمان

انظر [SECURITY.md](SECURITY.md). لا تضع أسماء زبائن حقيقية أو أرقام هاتف أو طلبات في issues عامة.

## الرخصة

MIT — انظر [LICENSE](LICENSE).

---

## خدمات مدفوعة (منفصلة عن هذا المشروع مفتوح المصدر)

هذه المكتبة مجانية ومفتوحة المصدر برخصة MIT، ولا تحتاج شراء أي شيء لاستعمالها. وبشكل منفصل، يقدّم NexoraVario صفحات هبوط جاهزة للدفع عند الاستلام للتجار الذين يفضّلون ألا يبنوها بأنفسهم:

- صفحة هبوط واحدة: 3000 دينار جزائري
- 5 صفحات هبوط: 12500 دينار جزائري
- 10 صفحات هبوط: 20000 دينار جزائري

- مثال صفحة هبوط: https://nexoravario.github.io/samples/cod-landing-ar.html
- الموقع: https://nexoravario.github.io
- صفحات الهبوط: https://www.facebook.com/profile.php?id=61597573190597
- الخدمات: https://www.facebook.com/profile.php?id=61596931025117

شراء خدمة اختياري وليس شرطاً للدعم في أخطاء هذا المستودع؛ استعمل الـ issues للكود مفتوح المصدر.
