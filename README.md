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

## [À RENSEIGNER]

Domaine du site · adresse de la boutique · horaires · e-mail et téléphone de contact · compte Instagram · mentions légales (raison sociale, SIRET, TVA) · seuil de livraison offerte · délai de fabrication · délai de réponse du sur mesure · tous les textes d'accueil et des 11 pages · photographies et texte alternatif.
