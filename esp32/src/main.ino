// Smart Cold Chain - Sujet 06 - Equipe B
// Bibliotheques : PubSubClient, ArduinoJson (+ DHT sensor library si capteur reel)
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <time.h>
#include "secrets.h"

#define SIMULATION_MODE 1   // 1 = valeurs simulees, 0 = capteur DHT22
#define LED_PIN 2
#define DHT_PIN 4

#if !SIMULATION_MODE
#include <DHT.h>
DHT dht(DHT_PIN, DHT22);
#endif

const unsigned long PUBLISH_MS = 5000;
const unsigned long RETRY_MS = 5000;
const String BASE = String("kit-esp32/06/B/team06b/") + DEVICE_ID;
const String T_TELEMETRY = BASE + "/telemetry";
const String T_STATUS = BASE + "/status";
const String T_COMMAND = BASE + "/command";

WiFiClientSecure net;
PubSubClient mqtt(net);
bool ledOn = false;
bool spike = false;
unsigned long lastPublish = 0, lastRetry = 0, lastWifiRetry = 0;

void onMessage(char* topic, byte* payload, unsigned int length) {
  JsonDocument doc;
  if (deserializeJson(doc, payload, length)) return;  // JSON invalide
  const char* led = doc["led"] | "";
  if (strcmp(led, "ON") == 0) ledOn = true;
  if (strcmp(led, "OFF") == 0) ledOn = false;
  if (doc["spike"].is<bool>()) spike = doc["spike"].as<bool>();
  digitalWrite(LED_PIN, ledOn ? HIGH : LOW);
  lastPublish = 0;  // publier le nouvel etat tout de suite
}

void connectMqtt() {
  String clientId = String("esp-") + DEVICE_ID;
  if (mqtt.connect(clientId.c_str(), MQTT_USER, MQTT_PASS,
                   T_STATUS.c_str(), 1, true, "{\"status\":\"offline\"}")) {
    mqtt.publish(T_STATUS.c_str(), "{\"status\":\"online\"}", true);
    mqtt.subscribe(T_COMMAND.c_str(), 1);
    Serial.println("MQTT connecte");
  } else {
    Serial.printf("Echec MQTT, code %d\n", mqtt.state());
  }
}

void publishMeasurement() {
  float temperature, humidity;
#if SIMULATION_MODE
  temperature = spike ? random(120, 150) / 10.0 : random(35, 65) / 10.0;
  humidity = random(500, 650) / 10.0;
  const char* source = "simulated";
#else
  temperature = dht.readTemperature();
  humidity = dht.readHumidity();
  if (isnan(temperature) || isnan(humidity)) { Serial.println("Erreur capteur"); return; }
  const char* source = "real";
#endif

  JsonDocument doc;
  doc["deviceId"] = DEVICE_ID;
  doc["timestamp"] = (long)time(nullptr);
  doc["source"] = source;
  doc["temperature"] = temperature;
  doc["humidity"] = humidity;
  doc["led"] = ledOn ? "ON" : "OFF";

  char buffer[200];
  serializeJson(doc, buffer);
  mqtt.publish(T_TELEMETRY.c_str(), buffer);
  Serial.println(buffer);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
#if !SIMULATION_MODE
  dht.begin();
#endif
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  configTime(0, 0, "pool.ntp.org", "time.google.com");  // requis pour verifier TLS
  net.setCACert(CA_CERT);
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setCallback(onMessage);
  mqtt.setBufferSize(512);
}

void loop() {
  unsigned long now = millis();
  if (WiFi.status() != WL_CONNECTED) {  // reconnexion non bloquante
    if (now - lastWifiRetry >= 10000) {
      lastWifiRetry = now;
      Serial.println("Connexion Wi-Fi...");
      WiFi.reconnect();
    }
    return;
  }
  if (time(nullptr) < 100000) return;  // attendre l'heure NTP
  if (!mqtt.connected()) {
    if (now - lastRetry >= RETRY_MS) { lastRetry = now; connectMqtt(); }
    return;
  }
  mqtt.loop();
  if (now - lastPublish >= PUBLISH_MS) { lastPublish = now; publishMeasurement(); }
}
