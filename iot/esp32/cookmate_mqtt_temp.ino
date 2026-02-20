#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <SPI.h>
#include <max6675.h>

// WiFi 
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";

// HiveMQ Cloud (TLS)
const char* MQTT_HOST = "23c68286d28242b8b430b9b608b9c83e.s1.eu.hivemq.cloud";
const int   MQTT_PORT = 8883;
const char* MQTT_USER = "cookmate_user";
const char* MQTT_PASS = "YOUR_HIVEMQ_CLOUD_PASSWORD";

// Device
const char* DEVICE_ID = "cookmate-001";

// MAX6675 pins
int thermoSO = 19;
int thermoCS = 5;
int thermoSCK = 18;

MAX6675 thermocouple(thermoSCK, thermoCS, thermoSO);

void connectWiFi() {
  Serial.print("Connecting WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi connected");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());
}

void setup() {
  Serial.begin(115200);
  delay(500);

  connectWiFi();
}

void loop() {
  double tempC = thermocouple.readCelsius();

  if (!isnan(tempC)) {
    Serial.print("Temperature: ");
    Serial.println(tempC);
  }

  delay(2000);
}
