import { DevicePrismaRepository } from '../../infrastructure/database/prisma/repositories/device.prisma.repository';
import { DeviceController } from './device.controller';
import { createDeviceRouter } from './device.routes';
import { DeviceService } from './device.service';

const deviceRepository = new DevicePrismaRepository();
const deviceService = new DeviceService(deviceRepository);
const deviceController = new DeviceController(deviceService);
const deviceRouter = createDeviceRouter(deviceController);

export const deviceModules = {
  repository: deviceRepository,
  service: deviceService,
  controller: deviceController,
  router: deviceRouter,
};
