import {
  CreateDeviceDTO,
  Device,
  DeviceDetail,
  UpdateDeviceDTO,
} from "./device.types";

export interface IDeviceRepository {
  findAll(): Promise<Device[]>;
  findAllPaginated(
    page: number,
    limit: number,
    onlyActive?: boolean,
  ): Promise<{
    devices: Device[];
    total: number;
  }>;
  findById(id: number): Promise<DeviceDetail | null>;
  create(data: CreateDeviceDTO): Promise<DeviceDetail>;
  update(id: number, data: UpdateDeviceDTO): Promise<DeviceDetail>;
  updateSensors(deviceId: number, parameterIds: number[]): Promise<void>;
  deleteById(id: number): Promise<void>;
  deleteSensorsByDeviceId(deviceId: number): Promise<void>;
}
