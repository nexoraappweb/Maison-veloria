# ONDA
Lancer : `python3 -m http.server 8000` dans ce dossier, puis `/` et `/admin.html`.

## Brancher Supabase
1. Créer un projet, exécuter `schema.sql` dans l'éditeur SQL.
2. Désactiver les inscriptions publiques tant que les comptes clients ne sont pas développés, puis créer votre utilisateur (Authentication).
3. `insert into public.admins select id from auth.users where email='VOTRE_EMAIL';`
4. Renseigner l'URL et la clé publique dans `config.js`.

## Suite prévue (non développée)
Profils et rôles, abonnements (paiement), catalogue (artistes, albums, titres), playlists, statistiques, signalements : une migration SQL et une rubrique d'administration par domaine, avec la même règle `is_admin()`.
