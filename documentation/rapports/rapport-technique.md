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

Les services couvrent les endpoints réellement montés par Express: `/auth/login`, `/auth/me`, `/users`, `/devices`, `/devices/:id/command`, `/batches`, `/measurements`, `/measurements/stats`, `/alerts`, `/alerts/:id/ack` et `/audit-logs`. Pour les commandes et le CRUD appareil, `:id` est l'`_id` MongoDB; le champ matériel `deviceId` sert aux topics MQTT.

Les statuts Device, les sources de mesure et les sévérités Alert du backend sont en minuscules (`online`/`offline`, `real`/`simulated`, `info`/`warning`/`critical`). Le frontend les normalise sans modifier les valeurs échangées avec l'API. Les rôles sont `ADMIN` et `USER`; le backend filtre les ressources selon le propriétaire et contrôle les commandes.

## Source des mesures
Le frontend n'intègre aucun mode mock, jeu de mesures de démonstration ou fallback. Il appelle uniquement l'API configurée avec `VITE_API_URL`; une indisponibilité backend reste visible comme une erreur. Les badges REAL/SIMULATED reflètent sans conversion sémantique le champ `source` reçu de l'API. Pour des mesures du capteur physique, le firmware doit être compilé avec `SIMULATION_MODE` égal à `0`; cette configuration relève de Yasser.

## Politique de polling
Le tableau de bord effectue une agrégation toutes les quatre secondes avec un verrou empêchant les requêtes qui se chevauchent. Le minuteur est supprimé lors du démontage du composant.

## Validation
Les formulaires contrôlent les champs obligatoires, les bornes température/humidité et la durée hors plage. Les validations backend restent indispensables.

## Sécurité frontend
Le stockage local conserve uniquement le jeton. Les mots de passe ne sont jamais présents dans le code. Les routes utilisateur sont protégées et les liens administrateur sont masqués pour les comptes USER.

## Backend, MQTT et persistance observés sur `main`
Le backend utilise Express, JWT avec expiration configurable, `bcryptjs` pour les mots de passe, middleware d'autorisation et journalisation des actions sensibles. MQTT.js se connecte à EMQX par `mqtts://` avec des identifiants depuis l'environnement; le firmware valide le certificat CA et configure un LWT retained sur le topic status. Les détails de collections, index réellement déclarés, TTL et pipelines sont dans `database/collections-et-index.md`.

Le backend remplace actuellement l'horodatage reçu du firmware par l'heure du serveur lors de l'enregistrement de la mesure. Pour conserver l'heure de capture, Yasser devrait valider et normaliser le champ `timestamp` entrant.

Le template backend expose une identité MQTT configurable, tandis que le firmware a une identité ESP32 séparée. Yasser doit confirmer que les comptes EMQX déployés sont distincts et limités aux topics nécessaires. Le script `test` du package backend est encore un placeholder qui sort en erreur; aucun test serveur automatisé n'est fourni sur `origin/main`.

## Stratégie de test
- Build Vite.
- Tests unitaires frontend des valeurs API.
- Validation JSON Postman.
- Inspection des fichiers, routes et imports.
- Tests d'intégration à réaliser avec le backend réel:
  - 401 sans jeton;
  - 403 pour les opérations ADMIN;
  - autorisation de commande LED pour ADMIN et propriétaire USER;
  - affichage des données MQTT;
  - persistance MongoDB.

  Le frontend est développé sur `frontend-dashboard`; le backend, le firmware et le seed sont sur `origin/main` / `origin/backend-esp32`. Le `main` local est en retard sur `origin/main` dans l'état audité. Aucun test réel EMQX, ESP32 ou MongoDB n'est revendiqué par le build/tests frontend.

## Améliorations futures
- Annulation des requêtes Axios obsolètes.
- Rafraîchissement automatique du JWT.
- Pagination côté serveur.
- Tests unitaires et d'interface.
- Export CSV/PDF.
- Notifications navigateur.
