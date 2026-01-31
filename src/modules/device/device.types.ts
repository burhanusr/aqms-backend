import { AirQualityIndex } from "../aq-index/aq-index.types";

export interface Device {
  id: number;
  code: string;
  name: string;
  location: string | null;
  isActive: boolean;
  indexStandard: AirQualityIndex;
  updatedAt: Date;
  sensorCount: number;
}

export interface DeviceDetail {
  id: number;
  code: string;
  name: string;
  location: string | null;
  isActive: boolean;
  indexStandard?: AirQualityIndex;
  sensors: Array<{
    id: number;
    code: string;
    name: string;
    unit: string;
    averagingTime?: number | null;
  }>;
  lastMeasurementAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDeviceDTO {
  code: string;
  name: string;
  location?: string;
  indexId: number;
  isActive?: boolean;
  parameterIds: number[];
}

export interface UpdateDeviceDTO {
  code?: string;
  name?: string;
  location?: string;
  indexId?: number;
  isActive?: boolean;
  parameterIds: number[];
}

export interface RemoveDeviceSensorDTO {
  sensorId: number;
}
