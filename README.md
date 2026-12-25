# Smart Cold Chain Monitoring System

Interface frontend du projet universitaire « Smart Cold Chain Monitoring System — Sujet 06 — Équipe B ». Cette partie est réalisée par Oumayma Lohiss.

## Description
La plateforme surveille la température, l'humidité, les lots et les appareils frigorifiques. Elle affiche les verdicts CONFORME / NON CONFORME, les durées cumulées hors seuil, les alertes, les sources REAL / SIMULATED et les états des appareils.

## Architecture

```text
ESP32
  -> EMQX Cloud MQTT (TLS, port 8883)
  -> Backend Node.js / Express
  -> MongoDB Atlas
  -> Frontend React
```

Préfixe MQTT: `kit-esp32/06/B/team06b/...`

## Technologies
- React 18 / Vite
- JavaScript ES6+
- Tailwind CSS
- React Router DOM
- Axios
- Recharts
- Lucide React

## Structure

```text
frontend/
  src/
    components/
    contexts/
    pages/
    services/
documentation/
  postman_collection.json
  diagrammes/
  rapports/
backend/     # Yasser
esp32/       # Yasser
database/    # Documentation Oumayma Lohiss
  collections-et-index.md
  seed.js   # Yasser
  documentation.md
```

## Installation

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

## Variables d'environnement

```env
VITE_API_URL=http://localhost:5000/api
```

- `VITE_API_URL`: URL de base du backend Express.

Le frontend utilise uniquement l'API réelle et ne génère pas de mesures. La valeur `source` (`real` ou `simulated`) affichée vient du backend et de la configuration du firmware.

Pour lire le capteur DHT22 au lieu des mesures simulées par le firmware, Yasser doit régler `SIMULATION_MODE` à `0` dans `esp32/src/main.ino`, configurer les secrets locaux et téléverser le firmware. Avec `SIMULATION_MODE` à `1`, le backend identifiera correctement ces mesures comme `simulated`.

## Intégration backend

Le frontend respecte strictement le contrat présenté dans le sujet:
- authentification JWT avec `Authorization: Bearer <token>`;
- utilisateurs, appareils, lots, mesures, alertes et journaux;
- aucun endpoint supplémentaire n'est inventé;
- une erreur API est affichée sans remplacement silencieux par des données fictives.

Pour démarrer le backend réel, depuis la racine du dépôt:

```powershell
cd backend
npm install
Copy-Item .env.example .env
# Renseigner MongoDB, EMQX, JWT et les paramètres ADMIN dans .env
node server.js
```

Une fois MongoDB configuré et accessible, lancer `node database/seed.js` depuis la racine pour créer le premier ADMIN. Le script lit `backend/.env`; il ne contient pas de compte ni de secret par défaut.

Pour le firmware, suivre `esp32/README.md`, copier le modèle de configuration vers `esp32/src/secrets.h` sans le versionner, puis choisir `SIMULATION_MODE` dans `esp32/src/main.ino`. La sortie LED est pilotée sur GPIO 2; le capteur réel configuré est le DHT22 sur GPIO 4.

## Postman
Importer `documentation/postman_collection.json` dans Postman. Les variables disponibles sont `baseUrl`, `token`, `deviceId`, `batchId`, `userId` et `alertId`. Le test de connexion sauvegarde automatiquement le JWT.

## Diagrammes Mermaid
Les diagrammes sont disponibles dans `documentation/diagrammes/`:
1. Cas d'utilisation;
2. Architecture à cinq couches;
3. Séquence de mesure;
4. Séquence de commande;
5. Diagramme de classes;
6. Collections MongoDB et index.

## Rapports PDF / LaTeX
Les sources prêtes à compiler sont disponibles dans `documentation/latex/`:
- trois rapports dans `documentation/latex/rapports/`;
- six diagrammes TikZ dans `documentation/latex/diagrammes/`;
- script Windows `documentation/latex/build-latex.ps1`.

Après installation de MiKTeX ou TeX Live:

```powershell
cd documentation\latex
.\build-latex.ps1
```

## Responsabilités
- Oumayma Lohiss: frontend React, collection Postman, rapports, documentation de base et README.
- Yasser: backend Node.js / Express, MQTT / EMQX, firmware ESP32, modèles et logique backend, seed MongoDB.

Le backend, le firmware et `database/seed.js` sont présents sur la branche distante d’intégration `origin/main` (également développés sur `origin/backend-esp32`). La branche `frontend-dashboard` porte le frontend et sa documentation; synchroniser/fusionner les branches avant de lancer les commandes backend ci-dessous. Les fichiers de Yasser ne sont pas modifiés par le travail frontend.

## Construction

```powershell
cd frontend
npm test
npm run build
npm run preview
```