# Rapport fonctionnel

## Projet
Smart Cold Chain est un système universitaire de suivi des conditions frigorifiques. Il associe un ESP32, HiveMQ Cloud MQTT, un backend Express, MongoDB Atlas et une interface React.

## Objectifs
- Superviser la température et l'humidité.
- Suivre plusieurs lots et appareils.
- Appliquer les seuils configurés.
- Mesurer la durée cumulée hors plage.
- Afficher le verdict CONFORME ou NON CONFORME.
- Gérer les alertes et les commandes à distance.

## Acteurs
### ADMIN
L'administrateur consulte toutes les données, gère les appareils, les lots et les utilisateurs, consulte les journaux et peut envoyer les commandes autorisées.

### USER
L'utilisateur consulte le tableau de bord, les appareils, les lots, les mesures et les alertes. Il peut acquitter les alertes et commander uniquement les appareils dont il est propriétaire, sous contrôle du backend.

## Fonctionnalités implémentées dans le frontend
- Connexion JWT, restauration de session, déconnexion et routes protégées.
- Contrôle d'accès ADMIN sur les utilisateurs et journaux.
- Tableau de bord avec polling toutes les quatre secondes.
- Gestion de l'affichage des appareils, lots, mesures et alertes.
- CRUD utilisateur, appareil et lot via les contrats API prévus.
- Historique Recharts avec seuils, filtres et tableau.
- Mode mock complet avec données clairement identifiées.

## États gérés
Chargement, succès, données vides, erreur API, formulaire invalide, accès interdit et absence de session.

## Limites
Le backend réel n'est pas inclus dans ce dépôt. Les résultats CRUD sont donc soumis à l'intégration avec l'API Membre 1. Les tests complets avec MQTT et MongoDB doivent être réalisés avec cette implémentation.
