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

// ===== MAX6675 SPI pins =====
int thermoSO  = 19;
int thermoSCK = 18;

// each sensor has its own CS pin
int thermoCS1 = 5;   // bottom
int thermoCS2 = 17;  // middle
int thermoCS3 = 16;  // top

// ===== Create thermocouple objects =====
MAX6675 thermocouple1(thermoSCK, thermoCS1, thermoSO);
MAX6675 thermocouple2(thermoSCK, thermoCS2, thermoSO);
MAX6675 thermocouple3(thermoSCK, thermoCS3, thermoSO);

// TLS client + MQTT
WiFiClientSecure secureClient;
PubSubClient mqtt(secureClient);

String telemetryTopic() {
  return String("cookmate/devices/") + DEVICE_ID + "/telemetry";
}

void connectWiFi() {
  Serial.print("Connecting WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi connected");
}

void connectMQTT() {

  mqtt.setServer(MQTT_HOST, MQTT_PORT);

  Serial.print("Connecting MQTT");

  while (!mqtt.connected()) {

    String clientId = String("esp32-") + DEVICE_ID;

    bool ok = mqtt.connect(clientId.c_str(), MQTT_USER, MQTT_PASS);

    if (ok) {
      Serial.println("\nMQTT connected");
    } else {
      Serial.print(".");
      delay(1200);
    }
  }
}

void setup() {

  Serial.begin(115200);
  delay(300);

  connectWiFi();

  secureClient.setInsecure(); // TLS
  connectMQTT();
}

void loop() {

  if (WiFi.status() != WL_CONNECTED) connectWiFi();
  if (!mqtt.connected()) connectMQTT();

  mqtt.loop();

  // ===== Read all 3 sensors =====
  float bottomTemp = thermocouple1.readCelsius();
  float middleTemp = thermocouple2.readCelsius();
  float topTemp    = thermocouple3.readCelsius();

  // ===== Calculate average =====
  float avgTemp = (bottomTemp + middleTemp + topTemp) / 3.0;

  Serial.println("----- Temperature Readings -----");

  Serial.print("Bottom: ");
  Serial.println(bottomTemp);

  Serial.print("Middle: ");
  Serial.println(middleTemp);

  Serial.print("Top: ");
  Serial.println(topTemp);

  Serial.print("Average: ");
  Serial.println(avgTemp);

  // temporary payload (still simple for this commit)
  String payload = String("{\"deviceId\":\"") + DEVICE_ID +
                   String("\",\"average\":") + String(avgTemp, 2) +
                   String(",\"ts\":") + String(millis()) + String("}");

  mqtt.publish(telemetryTopic().c_str(), payload.c_str());

  delay(2000);
}