# MAISON VELORIA — Étape 1 : base de données, sécurité, migration

## Contenu

| Fichier | Rôle |
|---|---|
| `supabase/migrations/001_schema.sql` | Tables, contraintes, index, URL lisibles, fonctions serveur |
| `supabase/migrations/002_security.sql` | RLS (lecture publique du « Publié » seulement), buckets de stockage |
| `supabase/migrations/003_seed_minimal.sql` | Lignes de départ vides (réglages, accueil, 11 pages en brouillon) |
| `scripts/migrate-from-admin.mjs` | Import des données de l'admin actuel (contrôle à blanc par défaut) |
| `scripts/make-demo-export.mjs` | Fabrique un export fictif pour répéter la migration |
| `Maison_Veloria___Administration_2_export.html` | Votre admin + un bouton « Exporter tout (JSON) » (rien d'autre n'est modifié) |

## Mise en place

1. Créer un projet Supabase, puis exécuter dans l'ordre `001`, `002`, `003` (éditeur SQL, ou `supabase db push`).
2. Créer votre compte (Authentication → Users), puis exécuter à la main la requête en bas de `003` pour vous déclarer administrateur.
3. Dans l'admin (copie `_export`) : Informations de la Maison → Données → **Exporter tout (JSON)**. Placer le fichier `veloria-export.json` à côté du script.
4. Contrôle à blanc : `node scripts/migrate-from-admin.mjs --file veloria-export.json`
5. Si 0 erreur : `npm i @supabase/supabase-js`, puis relancer avec `--apply` et les variables `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY`. L'import est rejouable sans doublons.

## Correspondance admin → base

| Admin | Base | Remarque |
|---|---|---|
| products : n, c, col, ref, status, p, stock, desc | `products` : name, category, collection_id, ref, status, price, stock, description | `col` (nom) devient un lien vers la collection : renommer une collection ne casse plus rien |
| m, s | metal, stone | |
| tit, w, ct, dim, cert, delay | gold_title, weight_g, carats, dimensions, certificate, lead_time | restent en **texte libre** : rien n'est converti ni perdu |
| seoT, seoD | seo_title, seo_description | |
| photos (liste) | `product_photos` (product_id, media_id, position) | position 0 = image principale ; réordonnable en une transaction |
| collections : name, desc, cover, status, order | name, description, cover_media_id, status, sort_order | |
| media : name, alt, tag, date, size | name, alt, tag, created_at, size_bytes + storage_path | |
| pages : title, intro, body, img, status, seoT, seoD | title, intro, body, hero_media_id, status, seo_title, seo_description | |
| content/home : aT, hS, hT, hB, hI, iT, sP, sT, k1–k3 (T/D/I), cT, cD, r1–r4 | `home_content` : announcement, hero_eyebrow, hero_title, hero_cta, hero_media_id, intro, signature_product_id, signature_text, craft_1…3_(title/text/media_id), custom_title, custom_text, reassurance_1…4 | une seule ligne |
| settings/shop : name, tag, logo, email, tel, adr, hor, ig, free, low, delay, legal | `shop_settings` : name, tagline, logo_media_id, email, phone, address, hours, instagram, free_shipping_threshold, low_stock_threshold, lead_time, legal | une seule ligne |
| orders : num, date, name, email, city, country, total, status, track, note | `orders` : num, created_at, customer_name, customer_email, city, country, total, status, tracking, internal_note | |
| orders.items : pid, n, c, m, s, q, pr | `order_items` : product_id, name, category, metal, size, quantity, unit_price | `s` est lu comme la **taille** (la valeur de démo est « Std ») |
| custom : date, name, email, type, metal, stone, budget, brief, status, quote, note | `custom_requests` : created_at, customer_name, customer_email, piece_type, metal, stone, budget, brief, status, quote, internal_note | |
| stats/site : visits, sources, devices | `stats_visits`, `stats_breakdown` | |

## Décisions à connaître (toutes réversibles)

- **Photos d'inspiration du sur mesure** : bucket **privé** `inspiration`, et non la médiathèque. La médiathèque est lisible par tous ; une photo envoyée par un client (bijou de famille, personne) ne doit pas y figurer.
- **Aucune écriture publique** : commandes, demandes sur mesure et formulaires passeront par des routes serveur qui valident les données. La clé `service_role` n'est jamais dans le site.
- **Textes par défaut de l'admin non copiés** : l'admin affiche des textes de remplacement (titre héro, introduction, bouton, « Créer votre bijou ») qui ne sont pas enregistrés. La base ne les reçoit que si vous les saisissez ou me le demandez.
- **Pages en brouillon** par défaut ; une page publiée sans contenu reste masquée sur le site.
- Ajouts techniques : `orders.stripe_session_id`, `orders.stock_applied` (évite de décrémenter deux fois), `slug` sur produits et collections (URL lisibles), numérotation automatique `VEL-xxxx` reprise après l'import.
- Rôles `owner / seller / workshop` : colonne prévue, sans effet avant l'étape 7 (tout administrateur a pour l'instant un accès complet).
- Non créés à cette étape (ils ne figurent pas dans votre modèle) : variantes de produit (étape 4), newsletter, rendez-vous, codes promo (étapes 3, 5, 7).

## Ce qui a été testé, et ce qui reste à valider

Testé : syntaxe et logique du script (export de démo propre et export avec anomalies volontaires : doublons de référence, collection fantôme, photo orpheline, catégorie invalide, total incohérent) ; chemin `--apply` avec un faux client Supabase (ordre d'écriture, idempotence, refus si erreurs) ; syntaxe de l'admin modifié.

**Non testé** : exécution des fichiers SQL sur une vraie base Postgres (aucune base disponible ici) ; écriture réelle via `@supabase/supabase-js` ; bouton d'export dans l'admin (dépend de l'API `downloads` de votre environnement) ; transfert des fichiers images.

Images : leurs fichiers ne sont pas dans l'export JSON. Placez-les dans un dossier nommé `<identifiant>.<extension>` et passez `--media ./dossier`, sinon les lignes sont créées sans fichier et le site affichera « Photographie à venir » jusqu'à ré-envoi dans la médiathèque.

## Étape suivante : pages du site, cookies, ancienne intro retirée (v7)

La v7 reprend **votre v6 telle quelle** (présentation immersive d'accueil, nouveau pied de page, emplacements photo, admin regroupé) et y ajoute ce qui suit. Par rapport à la v6, seuls `index.html`, `admin.html` (quatre textes d'aide) et `PRESENTATION-ACCUEIL.txt` (mis à jour) changent ; `img/` et les scripts sont repris tels quels.

**Ancienne intro retirée.** L'écran d'ouverture avec le logo qui se charge n'existe plus (HTML, CSS et script retirés). La **présentation immersive d'accueil** de la v6 est **conservée** : elle s'affiche à l'arrivée sans lien interne, une fois par session (voir `PRESENTATION-ACCUEIL.txt`).

**Fenêtre des cookies.** Elle s'ouvre à l'arrivée sur le site, tant qu'aucun choix n'est enregistré.
- « Tout refuser » et « Tout accepter » ont le même poids visuel ; « Personnaliser mes choix » ouvre le détail ; « Continuer sans accepter » (en haut de la fenêtre) et la touche Échap enregistrent un refus de la mesure d'audience.
- Catégories : *Essentiels* (toujours actifs : panier, favoris, connexion, mémorisation du choix) et *Mesure d'audience* (désactivée par défaut).
- Le choix est conservé **6 mois** (navigateur, clé `vck`), puis redemandé. Le lien « Gérer mes cookies » (pied de page, colonne Légal, et page Politique de cookies) permet de le modifier à tout moment.
- Sur les pages légales (cookies, confidentialité, mentions légales), la fenêtre devient discrète et ne bloque pas la lecture.
- Sur l'accueil, elle s'affiche **au-dessus de la présentation** : tant qu'elle est ouverte, clavier, molette et glissement n'agissent pas sur la présentation. Son lien « Politique de cookies » quitte la présentation et ouvre la page.
- **Aucun outil de mesure d'audience n'est branché pour l'instant.** Le jour où vous en ajoutez un, ne le chargez qu'après accord : `veloriaConsent.onChange(c => { if (c.analytics) { /* charger l'outil ici */ } })`. Autres appels : `veloriaConsent.get()`, `veloriaConsent.allowed("analytics")`, `veloriaConsent.open()`, et l'évènement `veloria:consent`.

**12 pages**, ouvertes par une adresse du type `index.html#/faq` (aucun serveur à configurer) et reliées au menu et au pied de page :

| Rubrique | Pages (adresse) |
|---|---|
| La Maison | `#/maison` (Notre histoire) · `#/sur-mesure` · `#/entretien` |
| Services | `#/guide-des-tailles` (avec outil « trouver sa taille ») · `#/retours` · `#/faq` · `#/contact` |
| Informations légales | `#/expedition` · `#/cgv` · `#/confidentialite` · `#/mentions-legales` · `#/cookies` |

Le menu du haut (« La Maison », « Sur mesure »), le bouton « Découvrir la Maison » (sous « Nos créations » et dans le bandeau citation) et le pied de page ouvrent ces pages. Le pied de page garde le dessin de la v6, avec quatre colonnes : *La Maison*, *Services*, *Mon compte*, *Légal*, et le lien « Revoir la présentation » en bas. « Mon compte » (Commandes, Paramètres, Mes favoris) ouvre l'espace client (connexion si besoin) ou la liste de favoris. Une adresse directe vers une page (`index.html#/faq`) ou un lien du pied de page ouvre la page sans rejouer la présentation.

**Comment l'admin pilote ces pages.** Chaque page a un texte par défaut (en français, déjà rédigé). Dans l'admin, onglet **Pages**, une page **Publié** avec un **Contenu** non vide *remplace* ce texte par défaut :
- Le rattachement se fait par **identifiant** ou par **titre** (accents et majuscules ignorés). Exemples reconnus : « FAQ », « Questions fréquentes » · « Livraison », « Politique d'expédition » · « CGV », « Conditions générales de vente » · « Mentions légales » · « Confidentialité », « Données personnelles » · « Cookies » · « À propos », « Notre histoire », « La Maison » · « Sur mesure » · « Entretien » · « Guide des tailles » · « Retours », « Échanges et retours » · « Contact », « Nous contacter ».
- Titre, introduction, **titre SEO** et **description SEO** de la page sont repris ; le contenu s'écrit en texte simple : ligne vide = nouveau paragraphe · `## Titre` = sous-titre · `### Titre` = sous-sous-titre · `- texte` = puce. Le HTML n'est jamais interprété (il s'affiche tel quel).
- Une page publiée dont le titre ne correspond à aucune page du site devient une **page en plus** (`#/p-…`), ajoutée à la colonne « Services » du pied de page.
- Une page en **Brouillon**, ou publiée sans contenu, est ignorée : elle ne remplace rien et le texte par défaut du site reste affiché. (La règle « masquée » de la section « Décisions à connaître » vaut pour les pages issues de la base ; les 12 pages par défaut, elles, restent toujours visibles.)
- Ces règles sont rappelées dans l'admin (`admin.html`), en haut de la fiche d'une page, et sous les blocs *Coordonnées*, *Boutique* et *Légal* des Réglages, où chaque valeur dit à quel endroit du site elle apparaît.

**Valeurs reprises de « Informations de la Maison »** : e-mail, téléphone, adresse, horaires, Instagram (page Contact) · seuil de livraison offerte (CGV, expédition, FAQ, Maison) · délai de fabrication (sur mesure, FAQ, expédition) · champ « Mentions légales » (remplace le bloc « Éditeur du site »). Tant qu'une valeur manque, le texte affiche en doré, entre crochets, ce qu'il faut renseigner (par exemple `[numéro de TVA]`), pour qu'aucune information fausse ne soit publiée par erreur.

**Formulaire de contact.** Aucune écriture publique en base (voir plus haut) : si l'e-mail de la Maison est renseigné (et valide), le bouton « Envoyer » ouvre la messagerie du visiteur avec le message prêt ; sinon, il affiche un message de démonstration et n'envoie rien. Un vrai envoi passera par une route serveur à l'étape prévue.

**Textes juridiques : modèles à faire valider.** CGV, confidentialité, cookies, mentions légales et retours sont rédigés sur la base du droit français de la consommation (délai de rétractation de 14 jours et exception du sur mesure, garantie légale de conformité, garantie des vices cachés, médiation, droits RGPD, adresse de la CNIL). Ce sont des modèles : ils ne remplacent pas la relecture d'un professionnel du droit. Les informations propres à la société (raison sociale, forme, capital, SIRET/RCS, TVA, directeur de la publication, hébergeur, médiateur) sont à compléter : elles figurent entre crochets dorés dans le texte (par exemple `[raison sociale]`).

**Ce qui change dans `index.html` par rapport à la v6** (le reste est identique) : retrait de l'ancien écran d'ouverture · menu, bouton « Découvrir la Maison » et pied de page reliés aux pages · fenêtre des cookies · un conteneur `<main id="pgv">`, une feuille de style `<style id="vpg">` et deux blocs `<script>` (pages, puis cookies) en fin de fichier · deux raccords avec la présentation (la fenêtre des cookies reste visible au-dessus d'elle ; ses commandes sont suspendues tant que la fenêtre est ouverte).

**Ce qui a été testé** (navigateur automatisé, fausse base Supabase, polices de secours) :
- arrivée avec la présentation (étapes, « La boutique », clavier, molette, glissement tactile, pastilles « Sur mesure » et panier, liens directs, « Revoir la présentation ») et fenêtre des cookies au-dessus d'elle ;
- ouverture et mémorisation du choix cookies, retrait, expiration à 6 mois, clavier (Tab, Échap) ;
- les 12 pages (titre, onglet du navigateur, focus, retour arrière) ; FAQ, outil de taille, formulaire de contact ; menu, logo, boutons « Découvrir la Maison » (bureau et mobile) et pied de page à quatre colonnes ;
- contenu et réglages venant de l'admin (remplacement, alias, SEO, pages en plus, brouillons, HTML échappé, lien direct vers une page de l'admin) ;
- affichage de l'admin (onglets Pages et Réglages, textes d'aide, autres onglets) avec un faux client Supabase ;
- absence de défilement horizontal à 390, 768 et 1440 px (accueil et pages), et à cinq largeurs pour le pied de page.

**Non testé** : votre vraie base Supabase (la table `pages` n'a pas pu être lue) ; les polices Cormorant Garamond et Jost (rendu avec des polices de secours) ; l'affichage sur de vrais téléphones ; l'envoi réel du formulaire de contact ; les photos de la présentation (le dossier `img/` est vide : les emplacements affichent « Photographie à venir »).

## [À RENSEIGNER]

Domaine du site · adresse de la boutique · horaires · e-mail et téléphone de contact · compte Instagram · mentions légales (raison sociale, forme juridique, capital, SIRET, TVA) · directeur de la publication · hébergeur du site · médiateur de la consommation · seuil de livraison offerte · délai de fabrication · délai de réponse du sur mesure · tous les textes d'accueil et des 11 pages · photographies et texte alternatif (dont les photos de `img/`, voir `img/LISEZMOI.txt`).
