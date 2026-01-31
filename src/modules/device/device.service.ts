import { AppError } from "../../shared/utils/app-error";
import { IDeviceRepository } from "./device.repository";
import {
  CreateDeviceDTO,
  Device,
  DeviceDetail,
  UpdateDeviceDTO,
} from "./device.types";

export class DeviceService {
  constructor(private readonly deviceRepository: IDeviceRepository) {}

  async getAllPaginated(
    page: number = 1,
    limit: number = 10,
    onlyActive?: boolean,
  ): Promise<{
    devices: Device[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { devices, total } = await this.deviceRepository.findAllPaginated(
      page,
      limit,
      onlyActive,
    );

    return { devices, total, page, limit };
  }

  async getById(id: number): Promise<DeviceDetail> {
    const device = await this.deviceRepository.findById(id);

    if (!device) {
      throw new AppError("Device not found", 404);
    }

    return device;
  }

  async create(data: CreateDeviceDTO): Promise<DeviceDetail> {
    if (!data.parameterIds || data.parameterIds.length === 0) {
      throw new AppError(
        "At least one sensor must be assigned to the device",
        400,
      );
    }

    return this.deviceRepository.create({
      indexId: data.indexId,
      code: data.code,
      name: data.name,
      location: data.location,
      isActive: data.isActive,
      parameterIds: data.parameterIds,
    });
  }

  async update(id: number, data: UpdateDeviceDTO): Promise<DeviceDetail> {
    const device = await this.deviceRepository.findById(id);

    if (!device) {
      throw new AppError("Device not found", 404);
    }

    return this.deviceRepository.update(id, {
      indexId: data.indexId,
      code: data.code,
      name: data.name,
      location: data.location,
      isActive: data.isActive,
      parameterIds: data.parameterIds,
    });
  }

  async updateSensors(deviceId: number, parameterIds: number[]): Promise<void> {
    await this.deviceRepository.updateSensors(deviceId, parameterIds);
  }

  async delete(id: number): Promise<void> {
    const device = await this.deviceRepository.findById(id);

    if (!device) {
      throw new AppError("Device not found", 404);
    }

    // delete sensors first to maintain referential integrity
    await this.deviceRepository.deleteSensorsByDeviceId(id);

    // delete device
    await this.deviceRepository.deleteById(id);
  }
}
