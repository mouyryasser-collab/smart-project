# Rapport conceptuel

## Architecture
La chaîne de données est organisée en cinq couches:

1. Capteurs et ESP32.
2. Broker EMQX Cloud MQTT en TLS sur le port 8883.
3. Backend Node.js / Express.
4. Base MongoDB Atlas.
5. Interface React.

## Flux de mesures
L'ESP32 publie sur `kit-esp32/06/B/team06b/<deviceId>/telemetry` un JSON contenant `deviceId`, `timestamp`, `source` (`real` ou `simulated`), température, humidité et état de la LED. Le backend s'abonne aux topics telemetry et status, valide les valeurs, met à jour l'appareil, calcule la conformité du lot et enregistre les mesures. Le frontend interroge les endpoints REST et affiche les données.

Le firmware configure un Last Will retenu `{ "status": "offline" }` sur le topic status; à la connexion, il publie l'état online. Le backend utilise MQTT sur TLS avec `MQTT_HOST`, `MQTT_PORT`, `MQTT_USER` et `MQTT_PASS`. Le firmware vérifie le certificat CA EMQX et retente les connexions Wi-Fi/MQTT sans délai bloquant dans la boucle principale.

## Flux de commande
Le frontend envoie une commande à `POST /devices/:id/command` (où `:id` est l'identifiant MongoDB du document Device). Le backend vérifie le jeton, le rôle et la propriété du dispositif avant de publier sur `kit-esp32/06/B/team06b/<deviceId>/command`. Le firmware applique ON/OFF à la sortie physique et inclut l'état LED dans la télémétrie suivante.

## Modèle conceptuel
Les documents sont référencés plutôt qu'imbriqués: les appareils référencent leur propriétaire, les lots ciblent un `deviceId`, les mesures référencent un lot, les alertes référencent appareil et lot, et les journaux référencent l'utilisateur. Les lectures de lots et mesures sont filtrées selon les appareils accessibles au rôle.

## Sécurité
- JWT dans l'en-tête `Authorization: Bearer <token>`.
- Aucune clé ni secret dans le frontend.
- Contrôle des rôles côté interface et vérification obligatoire côté backend.
- Requêtes 401 et 403 documentées dans Postman.

## Conformité métier
Une mesure est dans les seuils lorsque la température et l'humidité sont comprises dans les limites du lot associé. La durée cumulée est mise à jour par la logique backend et le verdict passe à NON CONFORME lorsque la durée maximale configurée est dépassée.
