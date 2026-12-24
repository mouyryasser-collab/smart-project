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
  database/
backend/     # Membre 1
esp32/       # Membre 1
database/    # Documentation Oumayma Lohiss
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
VITE_USE_MOCK=false
```

- `VITE_API_URL`: URL de base du backend Express.
- `VITE_USE_MOCK=true`: utilise les données de démonstration.
- `VITE_USE_MOCK=false`: utilise uniquement l'API réelle.

## Mode démonstration

```powershell
Copy-Item .env.example .env
# Modifier VITE_USE_MOCK=true
npm run dev
```

Toute donnée simulée est identifiée dans l'interface. Aucun faux historique n'est envoyé comme mesure réelle.

## Intégration backend

Le frontend respecte strictement le contrat présenté dans le sujet:
- authentification JWT avec `Authorization: Bearer <token>`;
- utilisateurs, appareils, lots, mesures, alertes et journaux;
- aucun endpoint supplémentaire n'est inventé;
- une erreur API est affichée sans remplacement silencieux par des données fictives.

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

## Responsabilités
- Oumayma Lohiss: frontend React, collection Postman, rapports, documentation de base et README.
- Membre 1: backend, ESP32 et intégration MQTT/MongoDB.

Les dossiers `backend/` et `esp32/` ne sont pas modifiés par cette implémentation frontend.

## Construction

```powershell
cd frontend
npm run build
npm run preview
```