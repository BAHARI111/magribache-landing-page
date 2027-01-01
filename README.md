# Magribache · Citernes souples sur mesure

**[Voir la landing page sur Netlify](https://citerne-souple.netlify.app/)**

Cette landing page présente les citernes souples de Magribache, fabricant marocain de réserves d’eau de **1 à 250 m³**. Elle permet aux visiteurs de découvrir les installations, de préciser leur besoin et de demander un devis depuis un téléphone ou un ordinateur.

**Le dépôt contient le front-end.** Le formulaire envoie ses données en JSON à une route CRM configurée dans `script.js`. La section [Intégration du back-end](#intégration-du-back-end) décrit le payload et les exigences côté serveur.

![Citerne souple Magribache installée en extérieur](assets/hero-citerne-souple-magribache-1400.webp)

## Découvrir la page

- **Accueil** — Trois photos illustrent le stockage d’eau, l’irrigation et la réserve incendie. Le bouton « Demander un devis » mène directement au formulaire.
- **Devis** — Les champs sont regroupés par thème. Une barre de progression indique combien de champs obligatoires sont valides.
- **En chiffres** — Quatre compteurs s’animent lorsque la section devient visible.
- **Réalisations** — Huit photos défilent toutes les cinq secondes. Le visiteur peut choisir une image, balayer sur mobile, utiliser les flèches du clavier ou ouvrir la vue agrandie.
- **Navigation** — Le menu « Explorer » donne un aperçu des rubriques. Des liens directs permettent de contacter Magribache sur WhatsApp et de consulter son [site institutionnel](https://citernemaroc.com/index.html).

## Lancer le projet

Avec un compte ayant accès au dépôt privé, cloner le projet puis ouvrir le dossier dans VS Code.

```sh
git clone https://github.com/BAHARI111/magribache-landing-page.git
cd magribache-landing-page
code .
```

Ouvrir `index.html` dans un navigateur récent. On peut aussi télécharger le ZIP depuis GitHub, l’extraire et ouvrir ce même fichier. La page fonctionne sans installation de dépendances ni compilation.

> **Tests du formulaire** — Lancer le CRM avec `npm run dev` sur le port 3000 et ouvrir la page avec Live Server sur `http://127.0.0.1:5500` ou `http://localhost:5500`.

## Technologies utilisées

| Technologie | Utilisation dans le projet |
| --- | --- |
| HTML5 | Sections sémantiques, formulaire natif, images adaptatives avec `picture` et fenêtres `dialog` |
| CSS | Grid et Flexbox, mises en page mobiles, transparence, transitions et prise en compte de `prefers-reduced-motion` |
| JavaScript natif | Navigation, validation complémentaire, progression du formulaire, interactions et envoi JSON au CRM |
| API du navigateur | `IntersectionObserver` pour détecter les sections visibles, `requestAnimationFrame` pour les compteurs et Web Animations API pour les apparitions |
| WebP et WOFF2 | Photos adaptées à l’écran et polices locales Manrope et Oswald |

Sur mobile, le navigateur charge en priorité un cadrage vertical de la première photo. Les suivantes sont chargées progressivement. Les animations d’entrée sont raccourcies et les diaporamas automatiques s’arrêtent quand la réduction des mouvements est activée.

## Google PageSpeed Insights

Audit du 12 décembre 2026 sur la [version déployée sur Netlify](https://citerne-souple-01a682.netlify.app/), avec Lighthouse 13.7.0.

| Rapport | Performances | Accessibilité | Bonnes pratiques | SEO |
| --- | ---: | ---: | ---: | ---: |
| [Mobile](https://pagespeed.web.dev/analysis/https-citerne-souple-01a682-netlify-app/8indbp3ygocndwg44n5896?form_factor=mobile) | 100/100 | 100/100 | 100/100 | 100/100 |
| [Ordinateur](https://pagespeed.web.dev/analysis/https-citerne-souple-01a682-netlify-app/8indbp3ygocndwg44n5896?form_factor=desktop) | 100/100 | 100/100 | 100/100 | 100/100 |

| Indicateur | Mobile | Ordinateur |
| --- | ---: | ---: |
| Premier contenu visible (FCP) | 0,9 s | 0,3 s |
| Plus grand élément visible (LCP) | 1,4 s | 0,5 s |
| Temps de blocage total (TBT) | 0 ms | 0 ms |
| Décalage cumulé de mise en page (CLS) | 0,022 | 0,01 |
| Speed Index | 1,7 s | 0,9 s |

Ces mesures de laboratoire correspondent à un chargement initial. Le test mobile simule un Moto G Power sur une connexion 4G lente. Google ne disposait pas de données de terrain pour cette URL lors de l’audit.

### Captures d’écran PageSpeed Insights

Le score de performance mobile varie légèrement entre les deux tests. La capture affiche **99/100** et le rapport lié plus haut indique **100/100**. Sur les deux captures, l’accessibilité, les bonnes pratiques et le SEO atteignent **100/100**.

**Mobile**

![PageSpeed Insights sur mobile — performances 99/100, navigation agentique 2/2](docs/pagespeed/mobile.png)

**Bureau**

![PageSpeed Insights sur ordinateur — performances 100/100, navigation agentique 2/2](docs/pagespeed/bureau.png)

### Mesures locales avant et après optimisation

Ces mesures proviennent de deux essais dans Edge à cache vide sur un écran simulé de 390 × 844 px, avec un débit descendant de 400 Ko/s, une latence de 90 ms et un processeur ralenti d’un facteur quatre.

| Indicateur | Avant | Après |
| --- | ---: | ---: |
| Poids des ressources dont le chargement a démarré dans les 1,5 premières secondes, hors HTML | 1,84 Mo | 174 Ko |
| Poids des deux fichiers de polices | 337 Ko | 53 Ko |
| Affichage du plus grand élément visible (LCP) | Non mesuré | 3,2 s |

Le poids des ressources demandées au démarrage a diminué d’environ **91 %**. Ce pourcentage mesure la réduction des octets demandés. Le score de performance Google nécessite un audit distinct de la page hébergée.

## Où intervenir dans le code

| Fichier | Rôle |
| --- | --- |
| [index.html](index.html) | Contenu, navigation, identifiant `devis`, destination du formulaire et valeurs des listes |
| [style.css](style.css) | Couleurs, typographie, animations et règles selon la taille d’écran |
| [interactions.js](interactions.js) | Interactions, compteurs, galerie et état du formulaire |
| [script.js](script.js) | Conversion des réponses en payload CRM et envoi JSON à la route configurée |
| [assets/](assets/) | Photos, logo, variantes WebP et polices avec leurs licences |
| [water.js](water.js) | Ancien effet WebGL conservé dans le dépôt. La page actuelle ne charge pas ce fichier. |

## Intégration du back-end

Sur Netlify, le formulaire de la section `#devis` envoie un `POST` JSON vers `https://lyrical-ghostwhite-cormorant-80.hostingersite.com/api/leads/website`. En local (`localhost`, `127.0.0.1`, `[::1]` ou `file:`), `script.js` conserve la route de développement `http://localhost:3000/api/leads/website`. Le serveur valide les coordonnées, l’usage et la capacité. Il fixe `source` à `WEBSITE`, `status` à `NEW` et `priority` à `MEDIUM`.

### Champs transmis

| Champ JSON | Origine / règle |
| --- | --- |
| `fullName` | Nom complet obligatoire |
| `phone` | Téléphone obligatoire, transmis sous forme de chaîne de 10 chiffres pour préserver le zéro initial |
| `email` | Adresse facultative, validée par le navigateur si renseignée |
| `activity` | Usage sélectionné dans le formulaire |
| `capacity` | Capacité recherchée, enregistrée dans les notes du prospect |
| `site_web` | Champ anti-spam qui doit rester vide |

**Usages acceptés** — Stockage d’eau, Réserve incendie, Agriculture et irrigation, Industrie et BTP, Autre projet sur mesure.

**Capacités acceptées** — À déterminer avec Magribache, 1 à 10 m³, 10 à 30 m³, 30 à 50 m³, 50 à 100 m³, Plus de 100 m³.

### Déployer le formulaire

1. Définir `LANDING_PAGE_ORIGIN` sur le serveur CRM à `https://citerne-souple.netlify.app`, sans barre oblique finale.
2. Vérifier que le CRM autorise les requêtes `OPTIONS` et `POST` avec `Content-Type: application/json` depuis cette origine. Le Pixel envoie `Lead` uniquement après consentement et confirmation du CRM (statut HTTP 2xx et `success: true`, champ anti-spam vide).
3. Réserver `CRM_API_KEY` aux appels entre serveurs vers `/api/leads`.
4. Vérifier qu’une demande sans e-mail est acceptée, que le zéro initial du téléphone est conservé et que les valeurs de `source`, `status` et `priority` correspondent aux enums du serveur.
