// src/infrastructure/mqtt/index.ts
import { mqttClient } from './mqtt.client';
import { mqttSubscriber } from './mqtt.subscriber';

export function startMQTT(): void {
  mqttClient.connect();
  mqttSubscriber.start();
}

export function stopMQTT(): void {
  mqttClient.disconnect();
}

export { mqttClient, mqttSubscriber };
