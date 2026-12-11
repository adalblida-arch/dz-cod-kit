# مسودات منشورات إطلاق dz-cod-kit

> مسودات جاهزة للنسخ، لكن **لا تنشرها قبل أن يصبح المستودع عاماً فعلاً**: المشروع لم يُنشر بعد. عند النشر، استبدل `[رابط المستودع]` / `[repository link]` / `[lien du dépôt]` بالرابط الحقيقي، وتحقق أن أسماء الواجهة والمميزات المذكورة مطابقة للكود النهائي. منشور واحد في المكان المناسب، بتعريف صريح بأنك صاحب المشروع، وبلا رسائل جماعية. روابط خدمات فقط.

---

## 1) عربي — منشور رئيسي (لصفحات الخدمات أو مجتمع يسمح بذلك)

أنا صاحب هذا المشروع، وأشاركه لأنه قد يفيد مطوّرين وتجاراً في الجزائر.

dz-cod-kit: أدوات مفتوحة المصدر برخصة MIT، JavaScript بلا أي تبعيات، للتجارة بالدفع عند الاستلام في الجزائر:

- الولايات 69: بحث بالرقم أو الاسم
- التحقق من أرقام الهاتف الجزائرية وتوحيد صيغتها
- حاسبة توصيل يهيّئها التاجر بأسعاره هو — المشروع لا يحتوي أي أسعار توصيل
- مولّد صفحة هبوط عربية من اليمين إلى اليسار مع استمارة طلب
- متتبّع طلبات يصدّر CSV

المكتبة مجانية، والمساهمات والتصحيحات مرحّب بها، خاصة تصحيحات بيانات الولايات بمصدر موثوق. توجد مسائل مناسبة للمبتدئين في المستودع.

المستودع: [رابط المستودع]

وبشكل منفصل عن الكود المجاني، لمن يفضّل صفحة هبوط جاهزة: صفحة واحدة 3000 دينار جزائري، 5 صفحات 12500 دينار جزائري، 10 صفحات 20000 دينار جزائري.
مثال: https://nexoravario.github.io/samples/cod-landing-ar.html
الموقع: https://nexoravario.github.io
صفحات الهبوط: https://www.facebook.com/profile.php?id=61597573190597
الخدمات: https://www.facebook.com/profile.php?id=61596931025117

---

## 2) عربي — نسخة قصيرة للمطوّرين

بنيت dz-cod-kit ونشرته مفتوح المصدر (MIT): 69 ولاية، تحقق من الهاتف الجزائري، حاسبة توصيل بأسعار يُدخلها التاجر، مولّد صفحة COD عربية RTL، وتصدير طلبات CSV. JavaScript ESM، صفر تبعيات.

أرحّب بالنقد والتصحيحات ومسائل المبتدئين مفتوحة: [رابط المستودع]

---

## 3) عربي — منشور تعليمي (قيمة أولاً، رابط في الآخر)

لماذا لا أضع أسعار توصيل داخل مكتبة مفتوحة المصدر؟

لأن الرسوم تختلف من تاجر لآخر، ومن شركة لأخرى، وتتغير مع الوقت. مكتبة تدّعي معرفة سعر التوصيل إلى ولاية ما ستكون خاطئة عند أغلب من يستعملها، والزبون هو من يدفع ثمن الخطأ عند الاستلام.

الحل الذي اخترته في dz-cod-kit: الحاسبة تستقبل رسوم التاجر حسب الولاية وطريقة التوصيل، وتقوم فقط بالبحث والحساب. ولاية غير مهيأة تعني «اسأل التاجر»، لا رقماً مخمّناً.

الكود والتوثيق بالعربية والفرنسية والإنجليزية: [رابط المستودع]

---

## 4) English — main post

I'm the author of this project, sharing it in case it helps developers and merchants in Algeria.

dz-cod-kit is an MIT-licensed, zero-dependency JavaScript (ESM) kit for cash-on-delivery commerce in Algeria:

- The 69 wilayas: lookup by code, full list, search by name
- Algerian phone validation and normalization
- A delivery calculator the merchant configures with their own fees — the project ships no delivery prices
- An Arabic RTL COD landing-page generator with an order form
- An order tracker with CSV export

The library is free. Contributions and corrections are welcome, especially wilaya-data corrections with a reliable source, and there are beginner-friendly issues in the repository.

Repository: [repository link]

Separately from the free code, for merchants who would rather have a landing page built for them: 1 page 3000 دينار جزائري, 5 pages 12500 دينار جزائري, 10 pages 20000 دينار جزائري.
Example: https://nexoravario.github.io/samples/cod-landing-ar.html
Website: https://nexoravario.github.io
Landing pages: https://www.facebook.com/profile.php?id=61597573190597
Services: https://www.facebook.com/profile.php?id=61596931025117

---

## 5) English — short developer post

I built and open-sourced dz-cod-kit (MIT): 69 Algerian wilayas, Algerian phone validation, a merchant-configured delivery calculator, an Arabic RTL COD landing-page generator, and CSV order export. Plain JavaScript ESM, zero dependencies.

Criticism, corrections, and first-time contributors welcome: [repository link]

---

## 6) Français — publication principale

Je suis l'auteur de ce projet et je le partage au cas où il aiderait des développeurs et des commerçants en Algérie.

dz-cod-kit est un kit JavaScript (ESM) sous licence MIT, sans aucune dépendance, pour le commerce avec paiement à la livraison en Algérie :

- Les 69 wilayas : recherche par code, liste complète, recherche par nom
- Validation et normalisation des numéros de téléphone algériens
- Un calculateur de livraison que le commerçant configure avec ses propres frais — le projet ne fournit aucun prix de livraison
- Un générateur de page d'atterrissage COD en arabe RTL avec formulaire de commande
- Un suivi de commandes avec export CSV

La bibliothèque est gratuite. Les contributions et corrections sont bienvenues, surtout les corrections des données des wilayas avec une source fiable, et le dépôt contient des issues adaptées aux débutants.

Dépôt : [lien du dépôt]

Séparément du code gratuit, pour les commerçants qui préfèrent une page d'atterrissage prête à l'emploi : 1 page 3000 دينار جزائري, 5 pages 12500 دينار جزائري, 10 pages 20000 دينار جزائري.
Exemple : https://nexoravario.github.io/samples/cod-landing-ar.html
Site web : https://nexoravario.github.io
Pages d'atterrissage : https://www.facebook.com/profile.php?id=61597573190597
Services : https://www.facebook.com/profile.php?id=61596931025117

---

## 7) Français — version courte pour développeurs

J'ai construit et publié en open source dz-cod-kit (MIT) : 69 wilayas algériennes, validation des téléphones algériens, calculateur de livraison configuré par le commerçant, générateur de page COD en arabe RTL et export CSV des commandes. JavaScript ESM simple, zéro dépendance.

Critiques, corrections et premières contributions bienvenues : [lien du dépôt]

---

## قبل كل نشر — قائمة تحقق

- [ ] المستودع عام فعلاً والرابط الحقيقي وُضع مكان العلامة.
- [ ] المميزات المذكورة موجودة في الكود النهائي، لا في الخطة فقط.
- [ ] قواعد المجتمع تسمح بهذا النوع من المنشورات، أو حصلت على إذن المشرفين.
- [ ] عرّفت بنفسك كصاحب المشروع.
- [ ] لا ادعاء نجوم أو مستخدمين أو أسعار توصيل أو ربح، ولا بيانات زبائن.
- [ ] روابط الخدمات فقط، والخدمة المدفوعة منفصلة بوضوح عن الكود المجاني.
