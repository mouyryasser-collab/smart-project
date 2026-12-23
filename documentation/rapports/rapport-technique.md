# Rapport technique

## Technologies frontend
- React 18 et Vite.
- JavaScript ES6+.
- Tailwind CSS, complété par une feuille CSS structurée.
- React Router DOM.
- Axios.
- Recharts.
- Lucide React.

## Structure frontend
Le code est organisé en composants de mise en page, contexte d'authentification, pages fonctionnelles, services API et données simulées.

## Communication API
Toutes les requêtes utilisent l'URL `VITE_API_URL` ou `http://localhost:5000/api`. Le jeton JWT est ajouté automatiquement par l'intercepteur Axios.

Les services couvrent uniquement les endpoints prescrits: authentification, utilisateurs, appareils, lots, mesures, statistiques, alertes et journaux.

## Mode réel et mode mock
Quand `VITE_USE_MOCK=false`, aucune donnée fictive n'est utilisée pour remplacer une erreur API. Les erreurs sont affichées clairement.

Quand `VITE_USE_MOCK=true`, les services utilisent des données démonstratives réalistes. Toutes les pages restent testables sans backend.

## Politique de polling
Le tableau de bord effectue une agrégation toutes les quatre secondes avec un verrou empêchant les requêtes qui se chevauchent. Le minuteur est supprimé lors du démontage du composant.

## Validation
Les formulaires contrôlent les champs obligatoires, les bornes température/humidité et la durée hors plage. Les validations backend restent indispensables.

## Sécurité frontend
Le stockage local conserve uniquement le jeton. Les mots de passe ne sont jamais présents dans le code. Les routes utilisateur sont protégées et les liens administrateur sont masqués pour les comptes USER.

## Stratégie de test
- Build Vite.
- Validation JSON Postman.
- Inspection des fichiers, routes et imports.
- Tests fonctionnels en mode mock.
- Tests d'intégration à réaliser avec le backend réel:
  - 401 sans jeton;
  - 403 pour les opérations ADMIN;
  - autorisation de commande LED pour ADMIN et propriétaire USER;
  - affichage des données MQTT;
  - persistance MongoDB.

## Améliorations futures
- Annulation des requêtes Axios obsolètes.
- Rafraîchissement automatique du JWT.
- Pagination côté serveur.
- Tests unitaires et d'interface.
- Export CSV/PDF.
- Notifications navigateur.
