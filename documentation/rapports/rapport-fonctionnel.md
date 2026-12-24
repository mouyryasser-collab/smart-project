# Rapport fonctionnel

## Projet
Smart Cold Chain est un système universitaire de suivi des conditions frigorifiques. Il associe un ESP32, EMQX Cloud MQTT, un backend Express, MongoDB Atlas et une interface React.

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
- Utilisation exclusive de l'API réelle; aucune mesure n'est générée dans le frontend. La source affichée est celle reçue du backend/firmware.

## États gérés
Chargement, succès, données vides, erreur API, formulaire invalide, accès interdit et absence de session.

## Limites
Le backend et le firmware sont présents sur la branche distante d'intégration `origin/main` et sont maintenus par Yasser. La branche locale `frontend-dashboard` ne contient que le frontend et ses documents. Les préférences USER et l'historique personnel des commandes ne sont pas exposés par les routes actuelles et ne sont donc pas implémentés dans l'interface. Le build frontend et les tests mock ne prouvent pas le fonctionnement d'un broker EMQX, d'un ESP32 physique ou d'une base MongoDB; ces intégrations doivent être vérifiées après synchronisation des branches, avec le matériel et les services réels.
