// src/infrastructure/mqtt/mqtt.client.ts
import mqtt, { MqttClient, IClientOptions } from 'mqtt';
import { mqttConfig } from '../../config';
import { mqttLogger } from '../logger/winston';

class MQTTClient {
  private static instance: MQTTClient;
  private client: MqttClient | null = null;
  private isConnected: boolean = false;

  private constructor() {}

  public static getInstance(): MQTTClient {
    if (!MQTTClient.instance) {
      MQTTClient.instance = new MQTTClient();
    }
    return MQTTClient.instance;
  }

  public connect(): void {
    if (this.client) {
      mqttLogger.warn('MQTT client already initialized');
      return;
    }

    const options: IClientOptions = {
      ...mqttConfig.options,
      clientId: mqttConfig.clientId,
      username: mqttConfig.username,
      password: mqttConfig.password,
    };

    mqttLogger.info('Connecting to MQTT broker...', {
      broker: mqttConfig.brokerUrl,
      clientId: mqttConfig.clientId,
    });

    this.client = mqtt.connect(mqttConfig.brokerUrl, options);

    this.client.on('connect', () => {
      this.isConnected = true;
      mqttLogger.info('Connected to MQTT broker successfully');
    });

    this.client.on('error', (error) => {
      mqttLogger.error('MQTT connection error', { error: error.message });
    });

    this.client.on('close', () => {
      this.isConnected = false;
      mqttLogger.warn('MQTT connection closed');
    });

    this.client.on('reconnect', () => {
      mqttLogger.info('Reconnecting to MQTT broker...');
    });

    this.client.on('offline', () => {
      this.isConnected = false;
      mqttLogger.warn('MQTT client is offline');
    });
  }

  public disconnect(): void {
    if (this.client) {
      this.client.end(true, {}, () => {
        mqttLogger.info('MQTT client disconnected');
      });
      this.client = null;
      this.isConnected = false;
    }
  }

  public subscribe(topic: string | string[], callback?: mqtt.ClientSubscribeCallback): void {
    if (!this.client) {
      throw new Error('MQTT client not initialized');
    }

    this.client.subscribe(topic, { qos: 1 }, (err, granted) => {
      if (err) {
        mqttLogger.error('Failed to subscribe to topic', { topic, error: err.message });
      } else {
        mqttLogger.info('Subscribed to topic', {
          topic,
          qos: granted?.[0]?.qos,
        });
      }
      callback?.(err, granted);
    });
  }

  public unsubscribe(topic: string | string[]): void {
    if (!this.client) {
      throw new Error('MQTT client not initialized');
    }

    this.client.unsubscribe(topic, (err) => {
      if (err) {
        mqttLogger.error('Failed to unsubscribe from topic', { topic, error: err.message });
      } else {
        mqttLogger.info('Unsubscribed from topic', { topic });
      }
    });
  }

  public publish(
    topic: string,
    message: string | Buffer,
    options?: mqtt.IClientPublishOptions
  ): void {
    if (!this.client) {
      throw new Error('MQTT client not initialized');
    }

    this.client.publish(topic, message, { qos: 1, ...options }, (err) => {
      if (err) {
        mqttLogger.error('Failed to publish message', {
          topic,
          error: err.message,
        });
      } else {
        mqttLogger.debug('Message published', { topic });
      }
    });
  }

  public onMessage(callback: (topic: string, payload: Buffer) => void): void {
    if (!this.client) {
      throw new Error('MQTT client not initialized');
    }

    this.client.on('message', callback);
  }

  public getClient(): MqttClient | null {
    return this.client;
  }

  public getConnectionStatus(): boolean {
    return this.isConnected;
  }
}

export const mqttClient = MQTTClient.getInstance();
