import mqtt from "mqtt";

console.log("🚀 testPublisher started");

const client = mqtt.connect(
  "mqtts://23c68286d28242b8b430b9b608b9c83e.s1.eu.hivemq.cloud:8883",
  {
    username: "cookmate_user",
    password: "WtNin_Qkb5uzU6z",
  }
);

client.on("connect", () => {
  console.log("✅ Connected to HiveMQ");

  setInterval(() => {
    const payload = {
      deviceId: "cookmate-001",
      bottom: 50,
      middle: 50,
      top: 50,
      average: 50,
      timestamp: Date.now(),
    };

    client.publish(
      "cookmate/devices/cookmate-001/telemetry",
      JSON.stringify(payload)
    );

    console.log("📤 Sent:", payload);
  }, 2000);
});

client.on("error", (err) => {
  console.error("❌ MQTT ERROR:", err.message);
});

client.on("offline", () => {
  console.log("⚠️ MQTT OFFLINE");
});