#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <SPI.h>
#include <max6675.h>

// ===== WiFi =====
const char* WIFI_SSID = "Dialog 4G 260";
const char* WIFI_PASS = "8a8877f5";

// ===== HiveMQ Cloud (TLS) =====
const char* MQTT_HOST = "23c68286d28242b8b430b9b608b9c83e.s1.eu.hivemq.cloud";
const int   MQTT_PORT = 8883;
const char* MQTT_USER = "cookmate_user";
const char* MQTT_PASS = "WtNin_Qkb5uzU6z";

// ===== Device ID =====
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


// ===== TLS + MQTT =====
WiFiClientSecure secureClient;
PubSubClient mqtt(secureClient);


// ===== MQTT topic =====
String telemetryTopic() {
  return String("cookmate/devices/") + DEVICE_ID + "/telemetry";
}


// ===== Connect WiFi =====
void connectWiFi() {

  Serial.print("Connecting WiFi");

  WiFi.begin(WIFI_SSID, WIFI_PASS);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi connected");
}


// ===== Connect MQTT =====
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
      delay(1500);
    }
  }
}


// ===== Send temperature =====
void sendTemperature() {

  float bottomTemp = thermocouple1.readCelsius();
  float middleTemp = thermocouple2.readCelsius();
  float topTemp    = thermocouple3.readCelsius();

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

  // ===== JSON Payload =====
  String payload = "{";
  payload += "\"deviceId\":\"cookmate-001\",";
  payload += "\"bottom\":" + String(bottomTemp) + ",";
  payload += "\"middle\":" + String(middleTemp) + ",";
  payload += "\"top\":" + String(topTemp) + ",";
  payload += "\"average\":" + String(avgTemp) + ",";
  payload += "\"timestamp\":" + String(millis());
  payload += "}";

  mqtt.publish(telemetryTopic().c_str(), payload.c_str());
}


// ===== SETUP =====
void setup() {

  Serial.begin(115200);

  delay(2000);

  connectWiFi();

  secureClient.setInsecure();

  connectMQTT();
}


// ===== LOOP =====
void loop() {

  if (!mqtt.connected()) {
    connectMQTT();
  }

  mqtt.loop();

  sendTemperature();

  delay(2000);
}