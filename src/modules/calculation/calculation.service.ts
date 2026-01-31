import { mqttLogger } from "../../infrastructure/logger/winston";
import { AppError } from "../../shared/utils/app-error";
import { ICalculationRepository } from "./calculation.repository";

import {
  AirQualityCalculationResult,
  TelemetryData,
  ParameterData,
  RawDataInput,
  IndexParameterInput,
  FinalIndexInput,
} from "./calculation.types";

interface EnrichedParameterData extends ParameterData {
  sensorId: number;
  parameterId: number;
  parameterName: string;
  isIndexable: boolean;
}

interface CalculatedParameter {
  sensorId: number;
  parameterId: number;
  parameterCode: string;
  parameterName: string;
  rawValue: number;
  indexValue: number;
  category: string;
}

export class CalculationService {
  constructor(private readonly repository: ICalculationRepository) {}

  /**
   * Process telemetry data from MQTT
   * Main orchestration method that coordinates the entire calculation workflow
   */
  async processTelemetry(
    telemetryData: TelemetryData,
  ): Promise<AirQualityCalculationResult> {
    const { deviceCode, timestamp: measuredAt, data } = telemetryData;

    // Step 1: Get device and its AQI standard
    const device = await this.getDeviceWithIndex(deviceCode);

    // Step 2: Enrich parameter data with sensor information
    const enrichedParameters = await this.enrichParametersWithSensors(
      data,
      device.id,
      deviceCode,
    );

    // Step 3: Save raw measurements
    await this.saveRawMeasurements(enrichedParameters, measuredAt);

    // Step 4: Calculate AQI for each parameter
    const calculatedParameters = await this.calculateParameterIndices(
      enrichedParameters,
      device.indexStandard.id,
      device.indexStandard.name,
    );

    // Step 5: Save calculated indices
    await this.saveCalculatedIndices(
      calculatedParameters,
      device.indexStandard.id,
      measuredAt,
    );

    // Step 6: Determine and save final AQI
    const finalResult = await this.determineFinalIndex(
      calculatedParameters,
      device.id,
      device.indexStandard.id,
      measuredAt,
    );

    // Step 7: Return formatted result
    return this.formatCalculationResult(
      deviceCode,
      device.indexStandard,
      finalResult,
      calculatedParameters,
      measuredAt,
    );
  }

  /**
   * Get device and validate it exists
   */
  private async getDeviceWithIndex(deviceCode: string) {
    const device = await this.repository.findDeviceByCode(deviceCode);

    if (!device) {
      throw new AppError(`Device with code ${deviceCode} not found`, 404);
    }

    return device;
  }

  /**
   * Enrich parameter data with sensor information from database
   */
  private async enrichParametersWithSensors(
    parameters: ParameterData[],
    deviceId: number,
    deviceCode: string,
  ): Promise<EnrichedParameterData[]> {
    const enrichedParameters: EnrichedParameterData[] = [];

    for (const param of parameters) {
      const sensor = await this.repository.findSensorByDeviceAndParameter(
        deviceId,
        param.parameterCode,
      );

      if (!sensor) {
        mqttLogger.warn(
          "Unregistered sensor received from device, skipping parameter",
          {
            deviceCode,
            deviceId,
            parameterCode: param.parameterCode,
            value: param.value,
          },
        );
        continue;
      }

      enrichedParameters.push({
        parameterCode: param.parameterCode,
        value: param.value,
        sensorId: sensor.id,
        parameterId: sensor.parameter.id,
        parameterName: sensor.parameter.name,
        isIndexable: sensor.parameter.isIndexable,
      });
    }

    if (enrichedParameters.length === 0) {
      mqttLogger.error("Telemetry received but no registered sensors matched", {
        deviceCode,
        deviceId,
        receivedParameters: parameters.map((p) => p.parameterCode),
      });

      throw new AppError(
        `No registered sensors found for telemetry on device ${deviceCode}`,
        400,
      );
    }

    return enrichedParameters;
  }

  /**
   * Save raw measurement data to database
   */
  private async saveRawMeasurements(
    parameters: EnrichedParameterData[],
    measuredAt: Date,
  ): Promise<void> {
    const rawData: RawDataInput[] = parameters.map((param) => ({
      sensorId: param.sensorId,
      measuredAt,
      value: param.value,
    }));

    await this.repository.saveMultipleRawData(rawData);
  }

  /**
   * Calculate AQI for each indexable parameter
   */
  private async calculateParameterIndices(
    parameters: EnrichedParameterData[],
    indexId: number,
    indexName: string,
  ): Promise<CalculatedParameter[]> {
    const calculatedParameters: CalculatedParameter[] = [];

    for (const param of parameters) {
      // Skip non-indexable parameters
      if (!param.isIndexable) {
        continue;
      }

      // Find appropriate breakpoint for this concentration
      const breakpoint = await this.repository.findBreakpointForParameter(
        param.parameterId,
        indexId,
        param.value,
      );

      if (!breakpoint) {
        mqttLogger.error("Breakpoint not found for parameter", {
          parameterCode: param.parameterCode,
          parameterId: param.parameterId,
          value: param.value,
          indexStandard: indexName,
        });

        throw new AppError(
          `No breakpoint found for parameter ${param.parameterCode} ` +
            `with concentration ${param.value} in ${indexName} standard`,
          400,
        );
      }

      // Calculate index using linear interpolation
      const indexValue = this.calculateIndexValue(
        param.value,
        breakpoint.cLow,
        breakpoint.cHigh,
        breakpoint.indexRange.iLow,
        breakpoint.indexRange.iHigh,
      );

      calculatedParameters.push({
        sensorId: param.sensorId,
        parameterId: param.parameterId,
        parameterCode: param.parameterCode,
        parameterName: param.parameterName,
        rawValue: param.value,
        indexValue,
        category: breakpoint.indexRange.category,
      });
    }

    if (calculatedParameters.length === 0) {
      throw new AppError(
        "No indexable parameters found in telemetry data",
        400,
      );
    }

    return calculatedParameters;
  }

  /**
   * Calculate air quality index using linear interpolation
   * Formula: I = ((I_high - I_low) / (C_high - C_low)) * (C - C_low) + I_low
   */
  private calculateIndexValue(
    concentration: number,
    cLow: number,
    cHigh: number,
    iLow: number,
    iHigh: number,
  ): number {
    const index =
      ((iHigh - iLow) / (cHigh - cLow)) * (concentration - cLow) + iLow;
    return Math.round(index);
  }

  /**
   * Save calculated indices to database
   */
  private async saveCalculatedIndices(
    calculatedParameters: CalculatedParameter[],
    indexId: number,
    measuredAt: Date,
  ): Promise<void> {
    const indexParameters: IndexParameterInput[] = calculatedParameters.map(
      (param) => ({
        indexId,
        sensorId: param.sensorId,
        rawValue: param.rawValue,
        indexValue: param.indexValue,
        category: param.category,
        measuredAt,
      }),
    );

    await this.repository.saveMultipleIndexParameters(indexParameters);
  }

  /**
   * Determine dominant pollutant and save final index
   */
  private async determineFinalIndex(
    calculatedParameters: CalculatedParameter[],
    deviceId: number,
    indexId: number,
    measuredAt: Date,
  ): Promise<CalculatedParameter> {
    // Find parameter with highest index value (dominant pollutant)
    const dominantParameter = calculatedParameters.reduce((max, current) =>
      current.indexValue > max.indexValue ? current : max,
    );

    // Save final index result
    const finalIndexData: FinalIndexInput = {
      indexId,
      deviceId,
      dominantPollutantId: dominantParameter.parameterId,
      indexValue: dominantParameter.indexValue,
      category: dominantParameter.category,
      measuredAt,
    };

    await this.repository.saveFinalIndex(finalIndexData);

    return dominantParameter;
  }

  /**
   * Format the calculation result for return
   */
  private formatCalculationResult(
    deviceCode: string,
    indexStandard: { code: string; name: string },
    dominantParameter: CalculatedParameter,
    calculatedParameters: CalculatedParameter[],
    timestamp: Date,
  ): AirQualityCalculationResult {
    return {
      deviceCode,
      indexCode: indexStandard.code,
      indexName: indexStandard.name,
      indexValue: dominantParameter.indexValue,
      category: dominantParameter.category,
      dominantPollutant: {
        code: dominantParameter.parameterCode,
        name: dominantParameter.parameterName,
        value: dominantParameter.rawValue,
        indexValue: dominantParameter.indexValue,
      },
      parameters: calculatedParameters.map((param) => ({
        parameterCode: param.parameterCode,
        parameterName: param.parameterName,
        rawValue: param.rawValue,
        indexValue: param.indexValue,
        category: param.category,
      })),
      timestamp,
    };
  }
}
