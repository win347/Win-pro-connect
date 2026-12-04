WIN BOT — projet connecté

Fichiers :
- index.html : WIN PRO, génération d'un coefficient de démonstration sans saisie manuelle.
- aviator.html : deuxième écran animé qui récupère le dernier signal publié par WIN PRO.
- netlify/functions/signal.mjs : API partagée et verrou anti-publications simultanées.
- netlify.toml / package.json : configuration Netlify Functions et dépendance Blobs.

Déploiement : publier le dossier complet WIN_BOT_CONNECTE avec un processus Netlify qui installe les dépendances et déploie les Functions. Un simple hébergement statique/drag-and-drop qui ne déploie pas les Functions ne suffit pas à la synchronisation.

Les coefficients sont des valeurs de démonstration générées par WIN PRO. Ils ne proviennent pas du vrai Aviator SPRIBE et ne prédisent pas ses résultats.
