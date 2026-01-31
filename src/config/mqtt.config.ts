// src/config/mqtt.config.ts
import { env } from "./env.config";

export const mqttConfig = {
  brokerUrl: env.MQTT_BROKER_URL,
  username: env.MQTT_USERNAME,
  password: env.MQTT_PASSWORD,
  clientId: env.MQTT_CLIENT_ID,
  topicPrefix: env.MQTT_TOPIC_PREFIX,
  options: {
    clean: true,
    connectTimeout: 4000,
    reconnectPeriod: 1000,
    keepalive: 60,
  },
  topics: {
    telemetry: `${env.MQTT_TOPIC_PREFIX}/telemetry/+`, // aqms/dev/telemetry/{deviceCode}
    command: `${env.MQTT_TOPIC_PREFIX}/command/+`, // aqms/dev/command/{deviceCode}
    status: `${env.MQTT_TOPIC_PREFIX}/status/+`, // aqms/dev/status/{deviceCode}
  },
} as const;
