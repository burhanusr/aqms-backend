export interface ParameterData {
  parameterCode: string;
  value: number;
}

export interface TelemetryData {
  deviceCode: string;
  timestamp: Date;
  data: ParameterData[];
}

export interface DominantPollutant {
  code: string;
  name: string;
  value: number;
  indexValue: number;
}

export interface CalculatedParameterResult {
  parameterCode: string;
  parameterName: string;
  rawValue: number;
  indexValue: number;
  category: string;
}

export interface AirQualityCalculationResult {
  deviceCode: string;
  indexCode: string;
  indexName: string;
  indexValue: number;
  category: string;
  dominantPollutant: DominantPollutant;
  parameters: CalculatedParameterResult[];
  timestamp: Date;
}

//-----------------

export interface DeviceWithIndex {
  id: number;
  indexStandard: {
    id: number;
    code: string;
    name: string;
  };
}

export interface SensorWithParameter {
  id: number;
  deviceId: number;
  parameter: {
    id: number;
    code: string;
    name: string;
    isIndexable: boolean;
  };
}

export interface BreakpointWithRange {
  indexRange: {
    id: number;
    iLow: number;
    iHigh: number;
    category: string;
  };
  cLow: number;
  cHigh: number;
}

export interface RawDataInput {
  sensorId: number;
  measuredAt: Date;
  value: number;
}

export interface IndexParameterInput {
  indexId: number;
  sensorId: number;
  rawValue: number;
  indexValue: number;
  category: string;
  measuredAt: Date;
}

export interface FinalIndexInput {
  indexId: number;
  deviceId: number;
  dominantPollutantId: number;
  indexValue: number;
  category: string;
  measuredAt: Date;
}
