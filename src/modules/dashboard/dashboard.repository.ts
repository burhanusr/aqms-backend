// src/modules/dashboard/dashboard.repository.ts

import {
  DeviceSlideData,
  DashboardStatistics,
  TrendDataPoint,
  StandardStatistics,
} from "./dashboard.types";

export interface IDashboardRepository {
  /**
   * Get all devices with their latest readings and index data
   * @param includeInactive - Whether to include inactive devices
   */
  getAllDevicesWithLatestData(
    includeInactive?: boolean,
  ): Promise<DeviceSlideData[]>;

  /**
   * Get a specific device with its latest readings
   * @param deviceId - Device ID
   */
  getDeviceById(deviceId: number): Promise<DeviceSlideData | null>;

  /**
   * Get trend data for a specific device and parameter
   * @param deviceId - Device ID
   * @param hours - Number of hours to look back
   * @param parameterId - Optional parameter ID (defaults to dominant pollutant)
   */
  getDeviceTrendData(
    deviceId: number,
    hours: number,
    parameterId?: number,
  ): Promise<TrendDataPoint[]>;

  /**
   * Get overall dashboard statistics
   * @param includeInactive - Whether to include inactive devices
   */
  getDashboardStatistics(
    includeInactive?: boolean,
  ): Promise<DashboardStatistics>;

  /**
   * Get statistics for a specific air quality index standard
   * @param standardCode - Standard code (e.g., 'ISPU', 'AQI_US')
   */
  getStandardStatistics(
    standardCode: string,
  ): Promise<StandardStatistics | null>;

  /**
   * Get total measurements count for today
   */
  getTodayMeasurementsCount(): Promise<number>;

  /**
   * Get count of devices with unhealthy air quality (index > 100)
   * @param includeInactive - Whether to include inactive devices
   */
  getUnhealthyDevicesCount(includeInactive?: boolean): Promise<number>;
}
