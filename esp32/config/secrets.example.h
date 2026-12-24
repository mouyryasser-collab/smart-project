// Copier en src/secrets.h puis remplir (secrets.h n'est pas versionne)
#define WIFI_SSID "nom_wifi"
#define WIFI_PASS "mot_de_passe_wifi"
#define MQTT_HOST "xxxx.emqxsl.com"
#define MQTT_PORT 8883
#define MQTT_USER "coldchain_esp32"
#define MQTT_PASS "mot_de_passe_mqtt"
#define DEVICE_ID "esp32-01"

// Coller ici le contenu du certificat CA telecharge depuis EMQX
static const char CA_CERT[] PROGMEM = R"EOF(
-----BEGIN CERTIFICATE-----
...
-----END CERTIFICATE-----
)EOF";
