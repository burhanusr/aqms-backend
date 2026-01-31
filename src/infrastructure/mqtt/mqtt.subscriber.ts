import { mqttClient } from "./mqtt.client";
import { mqttConfig } from "../../config";
import { mqttLogger } from "../logger/winston";
import { calculationModules } from "../../modules/calculation";
import { TelemetryData } from "../../modules/calculation/calculation.types";

interface RawTelemetryPayload {
  deviceCode?: string;
  timestamp?: string;
  data?: Array<{
    parameterCode: string;
    value: number;
  }>;
}

export class MQTTSubscriber {
  constructor() {}

  public start(): void {
    mqttClient.subscribe(mqttConfig.topics.telemetry);
    mqttClient.onMessage(this.handleMessage.bind(this));

    mqttLogger.info("MQTT subscriber started", {
      topics: Object.values(mqttConfig.topics),
    });
  }

  private handleMessage(topic: string, payload: Buffer): void {
    try {
      const message = payload.toString();
      mqttLogger.debug("Message received", { topic, message });

      if (topic.includes("/telemetry/")) {
        this.handleTelemetryMessage(topic, message).catch((error) => {
          mqttLogger.error("Unhandled error in telemetry processing", {
            topic,
            error: error instanceof Error ? error.message : "Unknown error",
            stack: error instanceof Error ? error.stack : undefined,
          });
        });
      }
    } catch (error) {
      mqttLogger.error("Error handling MQTT message", {
        topic,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  private async handleTelemetryMessage(
    topic: string,
    message: string,
  ): Promise<void> {
    try {
      const deviceCodeFromTopic = this.extractDeviceCode(topic);
      const telemetryData = this.parseAndValidatePayload(
        message,
        deviceCodeFromTopic,
      );

      mqttLogger.info("Processing telemetry data", {
        deviceCode: telemetryData.deviceCode,
        timestamp: telemetryData.timestamp,
        parametersCount: telemetryData.data.length,
      });

      const result =
        await calculationModules.service.processTelemetry(telemetryData);

      mqttLogger.info("Telemetry processed successfully", {
        deviceCode: result.deviceCode,
        indexValue: result.indexValue,
        category: result.category,
        dominantPollutant: result.dominantPollutant.code,
        timestamp: result.timestamp,
      });
    } catch (error) {
      mqttLogger.error("Failed to process telemetry", {
        topic,
        error: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined,
      });
    }
  }

  /**
   * Extract device code from MQTT topic
   * Expected format: aqms/dev/telemetry/{deviceCode}
   */
  private extractDeviceCode(topic: string): string | null {
    const segments = topic.split("/");
    const deviceCode = segments[segments.length - 1];

    if (!deviceCode?.trim()) {
      mqttLogger.warn("Cannot extract device code from topic", { topic });
      return null;
    }

    return deviceCode;
  }

  /**
   * Parse and validate telemetry payload
   */
  private parseAndValidatePayload(
    message: string,
    deviceCodeFromTopic: string | null,
  ): TelemetryData {
    const payload = this.parseJSON(message);
    const deviceCode = this.validateDeviceCode(payload, deviceCodeFromTopic);
    const timestamp = this.validateTimestamp(payload, deviceCode);
    const data = this.validateParameterData(payload);

    return { deviceCode, timestamp, data };
  }

  private parseJSON(message: string): RawTelemetryPayload {
    try {
      return JSON.parse(message);
    } catch (error) {
      throw new Error(
        `Invalid JSON: ${error instanceof Error ? error.message : "Parse failed"}`,
      );
    }
  }

  private validateDeviceCode(
    payload: RawTelemetryPayload,
    fallback: string | null,
  ): string {
    const deviceCode = payload.deviceCode || fallback;

    if (!deviceCode) {
      throw new Error("Device code not found in payload or topic");
    }

    return deviceCode;
  }

  private validateTimestamp(
    payload: RawTelemetryPayload,
    deviceCode: string,
  ): Date {
    if (!payload.timestamp) {
      mqttLogger.warn("Timestamp missing, using current time", { deviceCode });
      return new Date();
    }

    const timestamp = new Date(payload.timestamp);

    if (isNaN(timestamp.getTime())) {
      throw new Error(`Invalid timestamp format: ${payload.timestamp}`);
    }

    return timestamp;
  }

  private validateParameterData(payload: RawTelemetryPayload) {
    if (!Array.isArray(payload.data)) {
      throw new Error("Payload 'data' must be an array");
    }

    if (payload.data.length === 0) {
      throw new Error("Payload 'data' array cannot be empty");
    }

    return payload.data.map((item, index) => {
      if (!item.parameterCode || typeof item.parameterCode !== "string") {
        throw new Error(
          `Invalid parameterCode at index ${index}: ${JSON.stringify(item)}`,
        );
      }

      if (typeof item.value !== "number" || isNaN(item.value)) {
        throw new Error(
          `Invalid value at index ${index}: ${JSON.stringify(item)}`,
        );
      }

      return {
        parameterCode: item.parameterCode,
        value: item.value,
      };
    });
  }
}

export const mqttSubscriber = new MQTTSubscriber();
