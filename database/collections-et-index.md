# Collections MongoDB et index

Cette description est comparée aux modèles présents sur `origin/main`. `database/seed.js` est maintenu par Yasser et n'est pas modifié ici.

## Modèle et relations

Les entités sont stockées dans des collections séparées; les relations principales sont référencées, pas imbriquées:

- `users`: identité, e-mail, rôle et mot de passe haché par bcrypt. Le champ `password` est exclu des lectures Mongoose par défaut.
- `devices`: `ownerId` référence un utilisateur. `deviceId` est l'identifiant matériel utilisé dans les topics MQTT.
- `batches`: `deviceId` référence l'identifiant matériel sous forme de chaîne; les seuils, le verdict et la durée cumulée sont conservés avec le lot.
- `measurements`: `batchId` référence un lot; `deviceId` reprend l'identifiant matériel pour les recherches temporelles.
- `alerts`: `batchId` référence éventuellement un lot; `deviceId` identifie l'appareil concerné.
- `auditlogs`: `userId` référence l'auteur; `details` est un champ Mixed pour les détails variables d'une action.

## Index effectivement déclarés par les modèles

| Collection | Index déclarés | Usage |
| --- | --- | --- |
| `users` | `{ email: 1 }` unique | Connexion et unicité de l'e-mail. |
| `devices` | `{ deviceId: 1 }` unique | Retrouver un appareil reçu par MQTT. |
| `batches` | `{ deviceId: 1 }` | Récupérer les lots d'un appareil. |
| `measurements` | `{ deviceId: 1, timestamp: -1 }`; `{ batchId: 1, timestamp: -1 }`; TTL `{ timestamp: 1 }` à 90 jours | Historique par appareil/lot et expiration automatique. |
| `alerts` | `{ deviceId: 1, createdAt: -1 }` | Alertes d'un appareil dans l'ordre récent. |
| `auditlogs` | `{ createdAt: -1 }` | Journal récent. |

MongoDB crée également l'index `_id` standard. Aucun index `ownerId`, `active`, `acknowledged` ou `severity` n'est actuellement déclaré. Un index `{ ownerId: 1, deviceId: 1 }` peut être évalué pour les listes utilisateur de devices; il faut mesurer les requêtes avant de l'ajouter.

## Mesures horodatées et rétention

`Measurement` est actuellement une collection MongoDB ordinaire Mongoose, pas une collection Time Series. Un index TTL supprime les mesures 90 jours après `timestamp`. La politique répond à une rétention bornée, mais doit être confirmée avec les exigences métier avant la démonstration.

Une collection Time Series MongoDB est une option à évaluer si le débit de télémétrie augmente: `timestamp` comme champ temporel et un objet meta contenant `deviceId` (et éventuellement l'identifiant du lot). Elle peut améliorer le stockage de séries temporelles, mais nécessite une migration et la vérification des contraintes d'indexation, de TTL et des opérations de mise à jour utilisées par le backend. Ce n'est pas activé dans l'implémentation actuelle.

## Agrégations

L'endpoint réel `/api/measurements/stats` utilise `$match` sur `batchId`, puis `$group` pour calculer moyenne/minimum/maximum de température, moyenne d'humidité et nombre de mesures; `$project` retire le `_id` de groupe.

`$bucket` n'est pas utilisé actuellement. Il pourrait servir plus tard à présenter une distribution par plages de température ou des fenêtres temporelles, après validation de la granularité souhaitée; il ne faut pas le présenter comme une fonctionnalité implémentée.

## Sécurité et responsabilité

Les mots de passe sont hachés avec bcryptjs et le champ sensible n'est pas sélectionné par défaut. La création de l'ADMIN initial est gérée par `database/seed.js`, sous la responsabilité de Yasser. Aucun vrai secret ne doit être commité; les identifiants de broker et MongoDB doivent rester dans les fichiers `.env` ignorés par Git.
