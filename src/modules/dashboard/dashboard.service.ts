import { IDashboardRepository } from "./dashboard.repository";
import {
  DashboardOverviewResponse,
  DeviceDetailResponse,
  DeviceSlideData,
  StandardStatistics,
  TrendDataPoint,
} from "./dashboard.types";

export class DashboardService {
  constructor(private readonly repository: IDashboardRepository) {}

  /**
   * Get complete dashboard overview with all devices and statistics
   */
  async getDashboardOverview(
    includeInactive = false,
  ): Promise<DashboardOverviewResponse> {
    const [statistics, devices] = await Promise.all([
      this.repository.getDashboardStatistics(includeInactive),
      this.repository.getAllDevicesWithLatestData(includeInactive),
    ]);

    return {
      statistics,
      devices,
    };
  }

  /**
   * Get detailed information for a specific device
   */
  async getDeviceDetail(
    deviceId: number,
  ): Promise<DeviceDetailResponse | null> {
    const device = await this.repository.getDeviceById(deviceId);

    if (!device) {
      return null;
    }

    return {
      device,
    };
  }

  /**
   * Get trend data for a specific device and parameter
   */
  async getDeviceTrend(
    deviceId: number,
    hours = 24,
    parameterId?: number,
  ): Promise<TrendDataPoint[]> {
    // Validate hours range
    if (hours < 1 || hours > 168) {
      throw new Error("Hours must be between 1 and 168 (1 week)");
    }

    return this.repository.getDeviceTrendData(deviceId, hours, parameterId);
  }

  /**
   * Get statistics for a specific air quality index standard
   */
  async getStandardStatistics(
    standardCode: string,
  ): Promise<StandardStatistics | null> {
    return this.repository.getStandardStatistics(standardCode);
  }

  /**
   * Get all active devices
   */
  async getActiveDevices(): Promise<DeviceSlideData[]> {
    return this.repository.getAllDevicesWithLatestData(false);
  }

  /**
   * Get dashboard statistics only
   */
  async getStatistics(includeInactive = false) {
    return this.repository.getDashboardStatistics(includeInactive);
  }

  /**
   * Get today's measurement count
   */
  async getTodayMeasurementsCount(): Promise<number> {
    return this.repository.getTodayMeasurementsCount();
  }

  /**
   * Get unhealthy devices count
   */
  async getUnhealthyDevicesCount(includeInactive = false): Promise<number> {
    return this.repository.getUnhealthyDevicesCount(includeInactive);
  }

  /**
   * Validate if a device exists and is accessible
   */
  async validateDevice(deviceId: number): Promise<boolean> {
    const device = await this.repository.getDeviceById(deviceId);
    return device !== null;
  }
}
