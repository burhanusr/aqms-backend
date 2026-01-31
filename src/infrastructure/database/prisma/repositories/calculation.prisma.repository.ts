import { ICalculationRepository } from "../../../../modules/calculation/calculation.repository";
import {
  BreakpointWithRange,
  DeviceWithIndex,
  FinalIndexInput,
  IndexParameterInput,
  RawDataInput,
  SensorWithParameter,
} from "../../../../modules/calculation/calculation.types";
import { prisma } from "../client";

export class CalculationPrismaRepository implements ICalculationRepository {
  async findSensorByDeviceAndParameter(
    deviceId: number,
    parameterCode: string,
  ): Promise<SensorWithParameter | null> {
    const sensor = await prisma.masterSensor.findFirst({
      where: {
        deviceId,
        parameter: {
          code: parameterCode,
        },
      },
      select: {
        id: true,
        deviceId: true,
        parameter: {
          select: {
            id: true,
            code: true,
            name: true,
            isIndexable: true,
          },
        },
      },
    });

    return sensor;
  }

  async findDeviceByCode(deviceCode: string): Promise<DeviceWithIndex | null> {
    const device = await prisma.masterDevice.findFirst({
      where: { code: deviceCode },
      select: {
        id: true,
        index: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
    });

    if (!device) return null;

    return {
      id: device.id,
      indexStandard: device.index,
    };
  }

  async findBreakpointForParameter(
    parameterId: number,
    indexId: number,
    concentration: number,
  ): Promise<BreakpointWithRange | null> {
    const breakpoint = await prisma.masterParameterBreakpoint.findFirst({
      where: {
        parameterId,
        indexRange: {
          indexId,
        },
        cLow: { lte: concentration },
        cHigh: { gte: concentration },
      },
      select: {
        cLow: true,
        cHigh: true,
        indexRange: {
          select: {
            id: true,
            iLow: true,
            iHigh: true,
            category: true,
          },
        },
      },
    });

    if (!breakpoint) return null;

    return {
      indexRange: breakpoint.indexRange,
      cLow: Number(breakpoint.cLow),
      cHigh: Number(breakpoint.cHigh),
    };
  }

  async saveMultipleRawData(rawData: RawDataInput[]): Promise<void> {
    await prisma.transactionAirQualityRaw.createMany({
      data: rawData,
    });
  }

  async saveMultipleIndexParameters(
    data: IndexParameterInput[],
  ): Promise<void> {
    await prisma.transactionAirQualityIndexParameter.createMany({
      data,
    });
  }

  async saveFinalIndex(data: FinalIndexInput): Promise<void> {
    await prisma.transactionAirQualityIndexFinal.create({
      data,
    });
  }
}
