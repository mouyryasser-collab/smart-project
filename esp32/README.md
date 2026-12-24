# Firmware ESP32

1. Copier `config/secrets.example.h` en `src/secrets.h` et le remplir.
2. Arduino IDE : carte "ESP32 Dev Module", bibliotheques PubSubClient et ArduinoJson.
3. Arduino exige un dossier du meme nom que le fichier : copier `main.ino` et `secrets.h` dans un dossier `main/`.
4. Televerser, moniteur serie a 115200.

Topics : `kit-esp32/06/B/team06b/<deviceId>/{telemetry,status,command}`
`SIMULATION_MODE` : 1 = valeurs simulees, 0 = DHT22 sur GPIO 4.
