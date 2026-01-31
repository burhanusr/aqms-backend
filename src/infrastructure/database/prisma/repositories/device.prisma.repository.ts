import { IDeviceRepository } from "../../../../modules/device/device.repository";
import {
  CreateDeviceDTO,
  Device,
  DeviceDetail,
  UpdateDeviceDTO,
} from "../../../../modules/device/device.types";
import { prisma } from "../client";

export class DevicePrismaRepository implements IDeviceRepository {
  async findAll(): Promise<Device[]> {
    const devices = await prisma.masterDevice.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        location: true,
        isActive: true,
        updatedAt: true,
        index: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },

        _count: {
          select: {
            sensors: true,
          },
        },
      },
    });

    return devices.map((device) => ({
      id: device.id,
      code: device.code,
      name: device.name,
      location: device.location,
      isActive: device.isActive,
      indexStandard: {
        id: device.index.id,
        code: device.index.code,
        name: device.index.name,
      },
      updatedAt: device.updatedAt,
      sensorCount: device._count.sensors,
    }));
  }

  async findAllPaginated(
    page: number,
    limit: number,
    onlyActive?: boolean,
  ): Promise<{ devices: Device[]; total: number }> {
    const skip = (page - 1) * limit;

    const where = onlyActive !== undefined ? { isActive: onlyActive } : {};

    const [devices, total] = await prisma.$transaction([
      prisma.masterDevice.findMany({
        select: {
          id: true,
          code: true,
          name: true,
          location: true,
          isActive: true,
          updatedAt: true,
          index: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },

          _count: {
            select: {
              sensors: true,
            },
          },
        },
        where,
        skip,
        take: Number(limit),
        orderBy: { updatedAt: "desc" },
      }),
      prisma.masterDevice.count({ where }),
    ]);

    return {
      devices: devices.map((device) => ({
        id: device.id,
        code: device.code,
        name: device.name,
        location: device.location,
        isActive: device.isActive,
        indexStandard: {
          id: device.index.id,
          code: device.index.code,
          name: device.index.name,
        },
        updatedAt: device.updatedAt,
        sensorCount: device._count.sensors,
      })),
      total,
    };
  }

  async findById(id: number): Promise<DeviceDetail | null> {
    const device = await prisma.masterDevice.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        name: true,
        location: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,

        index: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },

        sensors: {
          select: {
            parameter: {
              select: {
                id: true,
                code: true,
                name: true,
                unit: true,
                averagingTime: true,
              },
            },
          },
        },
      },
    });

    if (!device) return null;

    const lastMeasurement = await prisma.transactionAirQualityRaw.aggregate({
      _max: {
        measuredAt: true,
      },
      where: {
        sensor: {
          deviceId: device.id,
        },
      },
    });

    return {
      id: device.id,
      code: device.code,
      name: device.name,
      location: device.location,
      isActive: device.isActive,

      indexStandard: {
        id: device.index.id,
        code: device.index.code,
        name: device.index.name,
      },

      sensors: device.sensors.map((s) => s.parameter),

      lastMeasurementAt: lastMeasurement._max.measuredAt ?? null,

      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    };
  }

  async create(data: CreateDeviceDTO): Promise<DeviceDetail> {
    const device = await prisma.masterDevice.create({
      data: {
        indexId: Number(data.indexId),
        code: data.code,
        name: data.name,
        location: data.location,
        isActive: data.isActive ?? true,
        sensors: {
          create: data.parameterIds.map((parameter) => ({
            parameterId: parameter,
            channelCode: `CH-${parameter}-${Date.now()}`,
            serialNumber: `SN-${data.code}-${parameter}-${Date.now()}`,
          })),
        },
      },
      select: {
        id: true,
        code: true,
        name: true,
        location: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,

        index: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },

        sensors: {
          select: {
            parameter: {
              select: {
                id: true,
                code: true,
                name: true,
                unit: true,
                averagingTime: true,
              },
            },
          },
        },
      },
    });

    const lastMeasurement = await prisma.transactionAirQualityRaw.aggregate({
      _max: {
        measuredAt: true,
      },
      where: {
        sensor: {
          deviceId: device.id,
        },
      },
    });

    return {
      id: device.id,
      code: device.code,
      name: device.name,
      location: device.location,
      isActive: device.isActive,

      indexStandard: {
        id: device.index.id,
        code: device.index.code,
        name: device.index.name,
      },

      sensors: device.sensors.map((s) => s.parameter),

      lastMeasurementAt: lastMeasurement._max.measuredAt ?? null,

      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    };
  }

  async update(id: number, data: UpdateDeviceDTO): Promise<DeviceDetail> {
    const device = await prisma.masterDevice.update({
      where: { id },
      data: {
        indexId: Number(data.indexId),
        name: data.name,
        location: data.location,
        isActive: data.isActive,
      },
      select: {
        id: true,
        code: true,
        name: true,
        location: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,

        index: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },

        sensors: {
          select: {
            parameter: {
              select: {
                id: true,
                code: true,
                name: true,
                unit: true,
                averagingTime: true,
              },
            },
          },
        },
      },
    });

    const lastMeasurement = await prisma.transactionAirQualityRaw.aggregate({
      _max: {
        measuredAt: true,
      },
      where: {
        sensor: {
          deviceId: device.id,
        },
      },
    });

    return {
      id: device.id,
      code: device.code,
      name: device.name,
      location: device.location,
      isActive: device.isActive,

      indexStandard: {
        id: device.index.id,
        code: device.index.code,
        name: device.index.name,
      },

      sensors: device.sensors.map((s) => s.parameter),

      lastMeasurementAt: lastMeasurement._max.measuredAt ?? null,

      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    };
  }

  async updateSensors(deviceId: number, parameterIds: number[]): Promise<void> {
    // Get current sensors
    const currentSensors = await prisma.masterSensor.findMany({
      where: { deviceId },
      select: { parameterId: true, id: true },
    });

    const currentParameterIds = currentSensors.map((s) => s.parameterId);

    // Find sensors to delete (not in new list)
    const sensorsToDelete = currentSensors.filter(
      (s) => !parameterIds.includes(s.parameterId),
    );

    // Find parameters to add (not in current list)
    const parametersToAdd = parameterIds.filter(
      (pId) => !currentParameterIds.includes(pId),
    );

    // Get device code for generating serial numbers
    const device = await prisma.masterDevice.findUnique({
      where: { id: deviceId },
      select: { code: true },
    });

    if (!device) {
      throw new Error("Device not found");
    }

    // Execute updates in transaction
    await prisma.$transaction([
      // Delete removed sensors
      ...(sensorsToDelete.length > 0
        ? [
            prisma.masterSensor.deleteMany({
              where: {
                id: { in: sensorsToDelete.map((s) => s.id) },
              },
            }),
          ]
        : []),

      // Add new sensors
      ...(parametersToAdd.length > 0
        ? [
            prisma.masterSensor.createMany({
              data: parametersToAdd.map((parameterId) => ({
                deviceId,
                parameterId,
                channelCode: `CH-${parameterId}-${Date.now()}`,
                serialNumber: `SN-${device.code}-${parameterId}-${Date.now()}`,
              })),
            }),
          ]
        : []),
    ]);
  }

  async deleteById(id: number): Promise<void> {
    await prisma.masterDevice.delete({ where: { id } });
  }

  async deleteSensorsByDeviceId(deviceId: number): Promise<void> {
    await prisma.masterSensor.deleteMany({ where: { deviceId } });
  }
}
