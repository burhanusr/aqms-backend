import { IDashboardRepository } from "../../../../modules/dashboard/dashboard.repository";
import {
  AirQualityIndexStandard,
  CategoryDistribution,
  DashboardStatistics,
  DeviceSlideData,
  ParameterReading,
  StandardStatistics,
  TrendDataPoint,
} from "../../../../modules/dashboard/dashboard.types";
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../client";

export class DashboardPrismaRepository implements IDashboardRepository {
  /**
   * Get category info from index value and standard ranges
   */
  private getCategoryFromIndex(
    indexValue: number,
    ranges: Array<{
      iLow: number;
      iHigh: number;
      category: string;
      color: string;
    }>,
  ): { category: string; color: string } {
    const range = ranges.find(
      (r) => indexValue >= r.iLow && indexValue <= r.iHigh,
    );
    return range
      ? { category: range.category, color: range.color }
      : { category: "Unknown", color: "#6B7280" };
  }

  /**
   * Map air quality index standard from database
   */
  private mapAirQualityIndexStandard(data: any): AirQualityIndexStandard {
    return {
      id: data.id,
      code: data.code,
      name: data.name,
      maxValue: this.calculateMaxValue(data.ranges),
      ranges: data.ranges.map((r: any) => ({
        iLow: r.iLow,
        iHigh: r.iHigh,
        category: r.category,
        color: r.color,
        description: r.description,
      })),
    };
  }

  /**
   * Calculate max value from ranges
   */
  private calculateMaxValue(ranges: Array<{ iHigh: number }>): number {
    return Math.max(...ranges.map((r) => r.iHigh));
  }

  /**
   * Get the last data received timestamp for a device
   */
  private async getLastDataReceivedTimestamp(
    deviceId: number,
  ): Promise<Date | null> {
    // Check both raw data and indexed parameter data to find the most recent
    const [latestRaw, latestIndexed] = await Promise.all([
      prisma.transactionAirQualityRaw.findFirst({
        where: {
          sensor: {
            deviceId,
          },
        },
        orderBy: { measuredAt: "desc" },
        select: { measuredAt: true },
      }),
      prisma.transactionAirQualityIndexParameter.findFirst({
        where: {
          sensor: {
            deviceId,
          },
        },
        orderBy: { measuredAt: "desc" },
        select: { measuredAt: true },
      }),
    ]);

    const timestamps = [
      latestRaw?.measuredAt,
      latestIndexed?.measuredAt,
    ].filter((time): time is Date => time !== null && time !== undefined);

    if (timestamps.length === 0) {
      return null;
    }

    return new Date(Math.max(...timestamps.map((time) => time.getTime())));
  }

  async getAllDevicesWithLatestData(
    includeInactive = false,
  ): Promise<DeviceSlideData[]> {
    const devices = await prisma.masterDevice.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: {
        index: {
          include: {
            ranges: {
              orderBy: { iLow: "asc" },
            },
          },
        },
        sensors: {
          include: {
            parameter: true,
          },
        },
        finals: {
          orderBy: { measuredAt: "desc" },
          take: 1,
          include: {
            dominantPollutant: true,
          },
        },
      },
    });

    const deviceSlideData: DeviceSlideData[] = [];

    // Get PM2.5 parameter ID once for all devices
    const pm25Parameter = await prisma.masterParameter.findFirst({
      where: { code: "PM25" },
      select: { id: true },
    });

    for (const device of devices) {
      const latestFinal = device.finals[0];
      if (!latestFinal) continue; // Skip devices without any final index data

      const indexStandard = this.mapAirQualityIndexStandard(device.index);

      // Get last data received timestamp
      const lastDataReceived = await this.getLastDataReceivedTimestamp(
        device.id,
      );

      // Get latest parameter readings
      const parameterReadings = await this.getLatestParameterReadings(
        device.id,
        device.indexId,
        latestFinal.measuredAt,
      );

      // Get trend data for PM2.5 (last 24 hours)
      const trendData = pm25Parameter
        ? await this.getDeviceTrendData(device.id, 24, pm25Parameter.id)
        : [];

      const categoryInfo = this.getCategoryFromIndex(
        latestFinal.indexValue,
        indexStandard.ranges,
      );

      const slideData: DeviceSlideData = {
        device: {
          id: device.id,
          code: device.code,
          name: device.name,
          location: device.location,
          isActive: device.isActive,
          lastUpdate: latestFinal.measuredAt,
          lastDataReceived: lastDataReceived,
          indexId: device.indexId,
          indexStandard,
          sensorCount: device.sensors.length,
        },
        sensors: device.sensors.map((s) => ({
          id: s.id,
          parameterId: s.parameterId,
          parameterCode: s.parameter.code,
          parameterName: s.parameter.name,
          channelCode: s.channelCode,
          serialNumber: s.serialNumber,
        })),
        parameterReadings,
        finalIndex: {
          indexValue: latestFinal.indexValue,
          category: categoryInfo.category,
          categoryColor: categoryInfo.color,
          dominantPollutantId: latestFinal.dominantPollutantId,
          dominantPollutantName: latestFinal.dominantPollutant.name,
          dominantPollutantCode: latestFinal.dominantPollutant.code,
          measuredAt: latestFinal.measuredAt,
        },
        trendData,
      };

      deviceSlideData.push(slideData);
    }

    return deviceSlideData;
  }

  async getDeviceById(deviceId: number): Promise<DeviceSlideData | null> {
    const device = await prisma.masterDevice.findUnique({
      where: { id: deviceId },
      include: {
        index: {
          include: {
            ranges: {
              orderBy: { iLow: "asc" },
            },
          },
        },
        sensors: {
          include: {
            parameter: true,
          },
        },
        finals: {
          orderBy: { measuredAt: "desc" },
          take: 1,
          include: {
            dominantPollutant: true,
          },
        },
      },
    });

    if (!device || device.finals.length === 0) {
      return null;
    }

    const latestFinal = device.finals[0];
    const indexStandard = this.mapAirQualityIndexStandard(device.index);

    // Get last data received timestamp
    const lastDataReceived = await this.getLastDataReceivedTimestamp(device.id);

    const parameterReadings = await this.getLatestParameterReadings(
      device.id,
      device.indexId,
      latestFinal.measuredAt,
    );

    // Get PM2.5 parameter ID
    const pm25Parameter = await prisma.masterParameter.findFirst({
      where: { code: "PM25" },
      select: { id: true },
    });

    // Get trend data for PM2.5 (last 24 hours)
    const trendData = pm25Parameter
      ? await this.getDeviceTrendData(device.id, 24, pm25Parameter.id)
      : [];

    const categoryInfo = this.getCategoryFromIndex(
      latestFinal.indexValue,
      indexStandard.ranges,
    );

    return {
      device: {
        id: device.id,
        code: device.code,
        name: device.name,
        location: device.location,
        isActive: device.isActive,
        lastUpdate: latestFinal.measuredAt,
        lastDataReceived: lastDataReceived,
        indexId: device.indexId,
        indexStandard,
        sensorCount: device.sensors.length,
      },
      sensors: device.sensors.map((s) => ({
        id: s.id,
        parameterId: s.parameterId,
        parameterCode: s.parameter.code,
        parameterName: s.parameter.name,
        channelCode: s.channelCode,
        serialNumber: s.serialNumber,
      })),
      parameterReadings,
      finalIndex: {
        indexValue: latestFinal.indexValue,
        category: categoryInfo.category,
        categoryColor: categoryInfo.color,
        dominantPollutantId: latestFinal.dominantPollutantId,
        dominantPollutantName: latestFinal.dominantPollutant.name,
        dominantPollutantCode: latestFinal.dominantPollutant.code,
        measuredAt: latestFinal.measuredAt,
      },
      trendData,
    };
  }

  async getDeviceTrendData(
    deviceId: number,
    hours: number,
    parameterId?: number,
  ): Promise<TrendDataPoint[]> {
    const startTime = new Date();
    startTime.setHours(startTime.getHours() - hours);

    // If no parameterId specified, get the dominant pollutant from latest final
    let targetParameterId = parameterId;
    if (!targetParameterId) {
      const latestFinal =
        await prisma.transactionAirQualityIndexFinal.findFirst({
          where: { deviceId },
          orderBy: { measuredAt: "desc" },
        });
      if (latestFinal) {
        targetParameterId = latestFinal.dominantPollutantId;
      }
    }

    if (!targetParameterId) {
      return [];
    }

    // Get parameter to check averaging time
    const parameter = await prisma.masterParameter.findUnique({
      where: { id: targetParameterId },
      select: { averagingTime: true },
    });

    // Get sensor for this device and parameter
    const sensor = await prisma.masterSensor.findFirst({
      where: {
        deviceId,
        parameterId: targetParameterId,
      },
    });

    if (!sensor) {
      return [];
    }

    // Get parameter readings with index values
    const parameterData =
      await prisma.transactionAirQualityIndexParameter.findMany({
        where: {
          sensorId: sensor.id,
          measuredAt: {
            gte: startTime,
          },
        },
        orderBy: { measuredAt: "asc" },
        select: {
          measuredAt: true,
          rawValue: true,
          indexValue: true,
        },
      });

    // If no averaging time is set, return raw data
    if (!parameter?.averagingTime) {
      return parameterData.map((data) => ({
        timestamp: data.measuredAt,
        rawValue: Number(data.rawValue),
        indexValue: data.indexValue,
      }));
    }

    // Apply averaging time aggregation
    return this.aggregateByAveragingTime(
      parameterData,
      parameter.averagingTime,
    );
  }

  /**
   * Aggregate trend data based on averaging time (in minutes)
   */
  private aggregateByAveragingTime(
    data: Array<{
      measuredAt: Date;
      rawValue: any;
      indexValue: number;
    }>,
    averagingTimeMinutes: number,
  ): TrendDataPoint[] {
    if (data.length === 0) {
      return [];
    }

    const averagingTimeMs = averagingTimeMinutes * 60 * 1000;
    const grouped = new Map<
      number,
      Array<{ rawValue: number; indexValue: number }>
    >();

    // Group data points by averaging time window
    for (const point of data) {
      const timestamp = point.measuredAt.getTime();
      const windowStart =
        Math.floor(timestamp / averagingTimeMs) * averagingTimeMs;

      if (!grouped.has(windowStart)) {
        grouped.set(windowStart, []);
      }

      grouped.get(windowStart)!.push({
        rawValue: Number(point.rawValue),
        indexValue: point.indexValue,
      });
    }

    // Calculate averages for each window
    const result: TrendDataPoint[] = [];

    for (const [windowStart, points] of grouped.entries()) {
      const avgRawValue =
        points.reduce((sum, p) => sum + p.rawValue, 0) / points.length;
      const avgIndexValue = Math.round(
        points.reduce((sum, p) => sum + p.indexValue, 0) / points.length,
      );

      result.push({
        timestamp: new Date(windowStart),
        rawValue: avgRawValue,
        indexValue: avgIndexValue,
      });
    }

    // Sort by timestamp
    result.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    return result;
  }

  async getDashboardStatistics(
    includeInactive = false,
  ): Promise<DashboardStatistics> {
    const whereClause = includeInactive ? {} : { isActive: true };

    // Get total and active devices
    const totalDevices = await prisma.masterDevice.count({
      where: whereClause,
    });
    const activeDevices = await prisma.masterDevice.count({
      where: { isActive: true },
    });

    // Get total sensors
    const totalSensors = await prisma.masterSensor.count({
      where: {
        device: whereClause,
      },
    });

    // Get measurements count for today
    const totalMeasurementsToday = await this.getTodayMeasurementsCount();

    // Get unhealthy devices count
    const unhealthyDevices =
      await this.getUnhealthyDevicesCount(includeInactive);

    // Get statistics by standard
    const standards = await prisma.masterAirQualityIndex.findMany({
      include: {
        ranges: {
          orderBy: { iLow: "asc" },
        },
      },
    });

    const statsByStandard: StandardStatistics[] = [];

    for (const standard of standards) {
      const standardStat = await this.getStandardStatistics(standard.code);
      if (standardStat) {
        statsByStandard.push(standardStat);
      }
    }

    return {
      totalDevices,
      activeDevices,
      totalSensors,
      activeSensors: totalSensors, // Assuming all sensors are active
      unhealthyDevices,
      totalMeasurementsToday,
      statsByStandard,
    };
  }

  async getStandardStatistics(
    standardCode: string,
  ): Promise<StandardStatistics | null> {
    const standard = await prisma.masterAirQualityIndex.findUnique({
      where: { code: standardCode },
      include: {
        ranges: {
          orderBy: { iLow: "asc" },
        },
        devices: {
          where: { isActive: true },
          include: {
            finals: {
              orderBy: { measuredAt: "desc" },
              take: 1,
            },
          },
        },
      },
    });

    if (!standard) {
      return null;
    }

    const devicesWithData = standard.devices.filter((d) => d.finals.length > 0);
    const deviceCount = devicesWithData.length;

    if (deviceCount === 0) {
      return {
        standardCode: standard.code,
        standardName: standard.name,
        deviceCount: 0,
        avgIndex: 0,
        categoryDistribution: [],
      };
    }

    // Calculate average index
    const totalIndex = devicesWithData.reduce((sum, device) => {
      return sum + device.finals[0].indexValue;
    }, 0);
    const avgIndex = Math.round(totalIndex / deviceCount);

    // Calculate category distribution
    const categoryMap = new Map<string, { count: number; color: string }>();

    devicesWithData.forEach((device) => {
      const indexValue = device.finals[0].indexValue;
      const categoryInfo = this.getCategoryFromIndex(
        indexValue,
        standard.ranges,
      );

      const existing = categoryMap.get(categoryInfo.category);
      if (existing) {
        existing.count++;
      } else {
        categoryMap.set(categoryInfo.category, {
          count: 1,
          color: categoryInfo.color,
        });
      }
    });

    const categoryDistribution: CategoryDistribution[] = Array.from(
      categoryMap.entries(),
    ).map(([category, data]) => ({
      category,
      count: data.count,
      color: data.color,
    }));

    return {
      standardCode: standard.code,
      standardName: standard.name,
      deviceCount,
      avgIndex,
      categoryDistribution,
    };
  }

  async getTodayMeasurementsCount(): Promise<number> {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const count = await prisma.transactionAirQualityRaw.count({
      where: {
        measuredAt: {
          gte: startOfDay,
        },
      },
    });

    return count;
  }

  async getUnhealthyDevicesCount(includeInactive = false): Promise<number> {
    const whereClause: Prisma.TransactionAirQualityIndexFinalWhereInput = {
      indexValue: { gt: 100 },
      device: includeInactive ? {} : { isActive: true },
    };

    // Get latest final index for each device
    const latestIndices = await prisma.transactionAirQualityIndexFinal.groupBy({
      by: ["deviceId"],
      where: whereClause,
      _max: {
        measuredAt: true,
      },
    });

    // Count how many have index > 100
    let unhealthyCount = 0;
    for (const entry of latestIndices) {
      const latestFinal =
        await prisma.transactionAirQualityIndexFinal.findFirst({
          where: {
            deviceId: entry.deviceId,
            measuredAt: entry._max.measuredAt!,
            indexValue: { gt: 100 },
          },
        });
      if (latestFinal) {
        unhealthyCount++;
      }
    }

    return unhealthyCount;
  }

  /**
   * Helper method to get latest parameter readings for a device
   */
  private async getLatestParameterReadings(
    deviceId: number,
    indexId: number,
    measuredAt: Date,
  ): Promise<ParameterReading[]> {
    const sensors = await prisma.masterSensor.findMany({
      where: { deviceId },
      include: {
        parameter: true,

        // Indexed (pollutant)
        transactionParameters: {
          where: { indexId, measuredAt },
          take: 1,
        },

        // Raw (environment)
        raws: {
          orderBy: { measuredAt: "desc" },
          take: 1,
        },
      },
    });

    const standard = await prisma.masterAirQualityIndex.findUnique({
      where: { id: indexId },
      include: {
        ranges: {
          orderBy: { iLow: "asc" },
        },
      },
    });

    if (!standard) {
      return [];
    }

    const readings: ParameterReading[] = [];

    for (const sensor of sensors) {
      const param = sensor.parameter;

      // POLLUTANT → indexed table
      if (param.isIndexable) {
        const indexed = sensor.transactionParameters[0];
        if (!indexed) continue;

        const categoryInfo = this.getCategoryFromIndex(
          indexed.indexValue,
          standard.ranges,
        );

        readings.push({
          parameterId: sensor.parameterId,
          code: param.code,
          name: param.name,
          type: param.type,
          rawValue: Number(indexed.rawValue),
          unit: param.unit,
          indexValue: indexed.indexValue,
          category: categoryInfo.category,
          categoryColor: categoryInfo.color,
          isIndexable: true,
        });

        continue;
      }

      // ENVIRONMENT → raw table
      const raw = sensor.raws[0];
      if (!raw) continue;

      readings.push({
        parameterId: sensor.parameterId,
        code: param.code,
        name: param.name,
        type: param.type,
        rawValue: Number(raw.value),
        unit: param.unit,
        indexValue: null,
        category: null,
        categoryColor: null,
        isIndexable: false,
      });
    }

    return readings;
  }
}
