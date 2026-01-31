export interface AirQualityIndexStandard {
  id: number;
  code: string;
  name: string;
  maxValue: number;
  ranges: AirQualityIndexRange[];
}

export interface AirQualityIndexRange {
  iLow: number;
  iHigh: number;
  category: string;
  color: string;
  description: string | null;
}

export interface DeviceInfo {
  id: number;
  code: string;
  name: string;
  location: string | null;
  isActive: boolean;
  lastUpdate: Date | null;
  lastDataReceived: Date | null;
  indexId: number;
  indexStandard: AirQualityIndexStandard;
  sensorCount: number;
}

export interface SensorInfo {
  id: number;
  parameterId: number;
  parameterCode: string;
  parameterName: string;
  channelCode: string;
  serialNumber: string | null;
}

export interface ParameterReading {
  parameterId: number;
  code: string;
  name: string;
  type: "POLLUTANT" | "ENVIRONMENT";
  rawValue: number;
  unit: string;
  indexValue: number | null;
  category: string | null;
  categoryColor: string | null;
  isIndexable: boolean;
}

export interface FinalIndexInfo {
  indexValue: number;
  category: string;
  categoryColor: string;
  dominantPollutantId: number;
  dominantPollutantName: string;
  dominantPollutantCode: string;
  measuredAt: Date;
}

export interface TrendDataPoint {
  timestamp: Date;
  rawValue: number;
  indexValue: number;
}

export interface DeviceSlideData {
  device: DeviceInfo;
  sensors: SensorInfo[];
  parameterReadings: ParameterReading[];
  finalIndex: FinalIndexInfo;
  trendData: TrendDataPoint[];
}

export interface CategoryDistribution {
  category: string;
  count: number;
  color: string;
}

export interface StandardStatistics {
  standardCode: string;
  standardName: string;
  deviceCount: number;
  avgIndex: number;
  categoryDistribution: CategoryDistribution[];
}

export interface DashboardStatistics {
  totalDevices: number;
  activeDevices: number;
  totalSensors: number;
  activeSensors: number;
  unhealthyDevices: number;
  totalMeasurementsToday: number;
  statsByStandard: StandardStatistics[];
}

export interface DashboardOverviewResponse {
  statistics: DashboardStatistics;
  devices: DeviceSlideData[];
}

export interface DeviceDetailResponse {
  device: DeviceSlideData;
}

// Query Parameters
export interface GetDashboardOverviewQuery {
  includeInactive?: boolean;
}

export interface GetDeviceTrendQuery {
  deviceId: number;
  hours?: number;
  parameterId?: number;
}

export interface GetDeviceDetailQuery {
  deviceId: number;
}
