# dz-cod-kit

Briques open source pour le commerce en ligne en Algérie, en JavaScript simple (ESM) et sans aucune dépendance : les 69 wilayas, la validation des numéros de téléphone algériens, un calculateur de livraison que le commerçant configure avec ses propres prix, un générateur de page d'atterrissage en arabe (RTL) pour le paiement à la livraison, et un suivi de commandes avec export CSV.

**Statut : publié sur GitHub.** La version 0.1.0 est disponible dans ce dépôt public. Il n'existe aujourd'hui aucune version dans un registre de paquets et le dépôt n'inclut actuellement aucune CI ; installez-le directement depuis GitHub et testez-le avec vos propres données avant d'en dépendre.

Documentation : [English](README.md) · [العربية](README.ar.md)

## Pourquoi

Vendre en ligne en Algérie signifie le plus souvent paiement à la livraison, un formulaire de commande avec choix de la wilaya, un numéro de téléphone réellement joignable, des frais de livraison qui varient selon la wilaya et le mode de livraison, et un tableur pour suivre les commandes. La plupart des outils e-commerce génériques ne modélisent rien de tout cela, alors les mêmes petites pièces sont réécrites sans cesse — souvent avec une liste de wilayas copiée quelque part, dépassée ou sans les wilayas récentes.

dz-cod-kit rassemble ces pièces une bonne fois, sans dépendances, pour qu'un développeur ou un commerçant puisse les intégrer à une page statique ou à un petit projet Node, en gardant le contrôle de ce qui lui appartient — avant tout, ses prix de livraison. Ce projet ne fournit aucun prix de livraison et ne prétend pas connaître les tarifs d'une quelconque société de livraison : le commerçant saisit les prix qu'il utilise réellement.

## Fonctionnalités

- **69 wilayas** — recherche d'une wilaya par code, liste complète, recherche par nom.
- **Numéros de téléphone algériens** — validation d'un numéro mobile algérien et normalisation des numéros écrits au format local ou international.
- **Calculateur de livraison configuré par le commerçant** — vous fournissez vos frais par wilaya et par mode de livraison ; le calculateur ne fait que la recherche et le calcul. Aucun prix intégré, aucun tarif de transporteur supposé.
- **Générateur de page d'atterrissage COD en arabe RTL** — produit une page arabe de droite à gauche, autonome, avec formulaire de commande, à partir de la description d'un produit.
- **Suivi de commandes CSV** — enregistrement des commandes, mise à jour de leur statut, export CSV ouvrable dans un tableur.
- **Zéro dépendance, ESM** — modules JavaScript simples, utilisables dans les navigateurs modernes et dans Node.

> **Note données (2026) :** les codes 1-69 suivent la loi 26-06 et le décret présidentiel 26-206 au Journal officiel ; sources dans [docs/DATA-SOURCES.md](docs/DATA-SOURCES.md). Certains livreurs peuvent encore utiliser 58 codes : vérifiez avant d'utiliser 59-69 en production.

## Installation

Le projet est publié sur GitHub. Installez-le directement depuis GitHub :

```bash
npm install git+https://github.com/adalblida-arch/dz-cod-kit.git
```

Ou clonez-le et importez les modules depuis votre copie :

```bash
git clone https://github.com/adalblida-arch/dz-cod-kit.git
```

Il n'y a pas de paquet publié dans un registre à ce stade ; ne comptez pas sur un simple nom de paquet tant qu'une version ne l'annonce pas.

### Dans un navigateur simple (sans bundler)

Le cœur dans `src/` n'importe que des modules relatifs — aucun module Node — copiez donc `src/` à côté de votre page et importez-le directement :

```html
<script type="module">
  import { listWilayas, createOrderTracker } from "./src/index.js";
  console.log(listWilayas().length); // 69
</script>
```

Un import par nom nu `"dz-cod-kit"` demande toujours Node, un bundler ou un import map ; c'est le fonctionnement des navigateurs, pas une dépendance du projet. Les identifiants de commande utilisent Web Crypto (`crypto.randomUUID()`, avec repli `getRandomValues()`).

## Utilisation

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

### Numéros de téléphone algériens

```js
import { validateAlgerianMobile, normalizeAlgerianMobile } from "dz-cod-kit";

// Mettez ici un vrai numéro issu de votre formulaire ; ceci n'est qu'un exemple de forme.
const input = PHONE_FROM_ORDER_FORM;

if (validateAlgerianMobile(input).valid) {
  const normalized = normalizeAlgerianMobile(input);
  console.log(normalized);
} else {
  console.log("Vérifiez le numéro de téléphone, s'il vous plaît.");
}
```

La validation contrôle la forme du numéro. Elle ne peut pas dire si un numéro est en service ni à qui il appartient.

### Calculateur de livraison (vos prix, pas les nôtres)

```js
import { createDeliveryCalculator } from "dz-cod-kit";

// Saisissez les frais que VOUS facturez. dz-cod-kit ne fournit aucun prix de livraison.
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

Si une wilaya ou un mode ne figure pas dans votre configuration, traitez-le dans votre interface comme « non desservi / demander au commerçant » plutôt que de deviner un frais.

### Page d'atterrissage COD en arabe RTL

```js
import { generateLandingPage } from "dz-cod-kit";

const html = generateLandingPage({
  productName: "اسم المنتج",
  description: "وصف صادق ومختصر للمنتج",
  price: YOUR_PRODUCT_PRICE,
  shopName: "اسم المتجر",
  whatsappNumber: YOUR_SHOP_PHONE,
  // Les frais de livraison, s'ils sont affichés, viennent de votre propre configuration ci-dessus.
});

// Écrivez html dans un fichier .html et hébergez-le là où vous hébergez vos pages statiques.
```

Relisez la page générée avant de l'utiliser : vérifiez la description du produit, le prix que vous avez saisi et la façon dont le formulaire vous transmet les commandes. Le générateur ne collecte pas les commandes lui-même et ne promet aucune vente.

### Suivi de commandes avec export CSV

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

Les commandes contiennent des données personnelles (noms et numéros de téléphone). Gardez les fichiers CSV exportés privés, ne les partagez qu'avec les personnes qui en ont besoin pour traiter la commande, et supprimez ce dont vous n'avez plus besoin.

## Ce que ce projet n'est pas

- Ce n'est pas une société de livraison et il ne fournit pas de prix de livraison.
- Ce n'est pas un service de paiement ; le paiement à la livraison se fait entre le commerçant, le livreur et le client.
- Il ne garantit ni ventes, ni trafic, ni revenu.
- C'est un logiciel récent, sans CI actuellement : testez-le avec vos propres données avant d'en dépendre.

## Contribuer

Voir [CONTRIBUTING.md](CONTRIBUTING.md) et [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Les corrections des données des wilayas sont particulièrement bienvenues — citez une source fiable dans votre issue ou votre pull request.

## Sécurité

Voir [SECURITY.md](SECURITY.md). Ne mettez pas de vrais noms de clients, numéros de téléphone ou commandes dans des issues publiques.

## Licence

MIT — voir [LICENSE](LICENSE).

---

## Services payants (distincts de ce projet open source)

Cette bibliothèque est gratuite et open source sous licence MIT, et vous n'avez rien à acheter pour l'utiliser. Séparément, NexoraVario propose des pages d'atterrissage COD prêtes à l'emploi pour les commerçants qui préfèrent ne pas les construire eux-mêmes :

- 1 page d'atterrissage : 3000 دينار جزائري
- 5 pages d'atterrissage : 12500 دينار جزائري
- 10 pages d'atterrissage : 20000 دينار جزائري

- Exemple de page d'atterrissage : https://nexoravario.github.io/samples/cod-landing-ar.html
- Site web : https://nexoravario.github.io
- Pages d'atterrissage : https://www.facebook.com/profile.php?id=61597573190597
- Services : https://www.facebook.com/profile.php?id=61596931025117

L'achat d'un service est facultatif et n'est pas requis pour obtenir de l'aide sur les bogues de ce dépôt ; utilisez les issues pour le code open source.
