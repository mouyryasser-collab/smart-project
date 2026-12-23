# Rapport conceptuel

## Architecture
La chaîne de données est organisée en cinq couches:

1. Capteurs et ESP32.
2. Broker HiveMQ Cloud MQTT en TLS sur le port 8883.
3. Backend Node.js / Express.
4. Base MongoDB Atlas.
5. Interface React.

## Flux de mesures
L'ESP32 publie les mesures dans le préfixe `kit-esp32/06/B/team06b/...`. Le backend les traite, détermine leur conformité, met à jour la durée hors plage et les persiste. Le frontend interroge les endpoints REST et affiche les données.

## Flux de commande
Le frontend envoie une commande à `POST /devices/:id/command`. Le backend vérifie le jeton, le rôle et la propriété du dispositif avant de publier sur MQTT.

## Modèle conceptuel
Un utilisateur peut posséder plusieurs appareils. Un appareil surveille des lots et produit des mesures. Les mesures peuvent déclencher des alertes. Les actions des utilisateurs sont inscrites dans les journaux d'audit.

## Sécurité
- JWT dans l'en-tête `Authorization: Bearer <token>`.
- Aucune clé ni secret dans le frontend.
- Contrôle des rôles côté interface et vérification obligatoire côté backend.
- Requêtes 401 et 403 documentées dans Postman.

## Conformité métier
Une mesure est dans les seuils lorsque la température et l'humidité sont comprises dans les limites du lot associé. Le verdict global tient compte de la durée cumulée hors plage et du seuil maximal configuré.
