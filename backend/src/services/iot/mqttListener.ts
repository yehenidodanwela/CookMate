import dotenv from "dotenv";
dotenv.config();

import mqtt from "mqtt";

const MQTT_HOST =
  "mqtts://23c68286d28242b8b430b9b608b9c83e.s1.eu.hivemq.cloud:8883";

const MQTT_PASSWORD = process.env.MQTT_PASSWORD;

if (!MQTT_PASSWORD) {
  console.error("MQTT_PASSWORD is missing in .env file");
  process.exit(1);
}

const client = mqtt.connect(MQTT_HOST, {
  username: "cookmate_user",
  password: MQTT_PASSWORD,
});

const TARGET_TEMP = 180;

client.on("connect", () => {
  console.log("Connected to HiveMQ");

  client.subscribe("cookmate/devices/+/telemetry", (err) => {
    if (err) {
      console.error(" Failed to subscribe:", err);
    } else {
      console.log("Listening to cookmate/devices/+/telemetry");
    }
  });
});

client.on("message", (topic, message) => {
  try {
    const data = JSON.parse(message.toString());

    const deviceId = data.deviceId ?? "unknown-device";
    const avgTemp = data.average;

    console.log("MQTT message received");
    console.log("Topic:", topic);
    console.log("Device:", deviceId);
    console.log("Average Temp:", avgTemp);

    if (avgTemp > TARGET_TEMP) {
      console.log("Oil overheating!");
    }

    console.log("---------------------------");
  } catch (err) {
    console.error("Invalid MQTT message:", message.toString());
  }
});

client.on("error", (err) => {
  console.error("MQTT connection error:", err);
});