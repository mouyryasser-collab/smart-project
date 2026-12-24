# Collections MongoDB et index

## Collection `users`
- `_id`, `name`, `email`, `passwordHash`, `role`.
- Index unique: `{ email: 1 }`.
- Le mot de passe doit être stocké sous forme de hash.

## Collection `devices`
- `_id`, `deviceId`, `name`, `location`, `ownerId`, `status`, `ledState`, `lastSeen`.
- Index unique: `{ deviceId: 1 }`.
- Index: `{ ownerId: 1 }`.

## Collection `batches`
- `_id`, `name`, `productType`, `deviceId`, `minTemp`, `maxTemp`, `minHum`, `maxHum`, `maxOutOfRangeSec`, `outOfRangeDurationSec`, `verdict`, `active`.
- Index: `{ deviceId: 1 }`, `{ active: 1 }`.

## Collection `measurements`
- `_id`, `deviceId`, `batchId`, `temperature`, `humidity`, `source`, `timestamp`, `inRange`.
- Index composé recommandé: `{ batchId: 1, timestamp: -1 }`.
- Index composé recommandé: `{ deviceId: 1, timestamp: -1 }`.
- Index TTL uniquement si une politique de rétention est décidée.

## Collection `alerts`
- `_id`, `type`, `message`, `severity`, `deviceId`, `batchId`, `acknowledged`, `createdAt`.
- Index: `{ createdAt: -1 }`, `{ severity: 1 }`, `{ acknowledged: 1 }`.

## Collection `auditlogs`
- `_id`, `action`, `userId`, `role`, `details`, `createdAt`.
- Index: `{ createdAt: -1 }`, `{ userId: 1 }`.

Les index ci-dessus sont une proposition technique compatible avec les filtres du contrat API. Ils doivent être créés par le membre responsable du backend, sans modification ESP32 ni ajout d'endpoints frontend.
