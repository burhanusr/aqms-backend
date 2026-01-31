import { Router } from "express";
import { DeviceController } from "./device.controller";
import { validate } from "../../shared/middlewares/validate.middleware";
import {
  createDeviceSchema,
  updateDeviceSchema,
  getDeviceByIdSchema,
  deleteDeviceSchema,
  listDevicesSchema,
} from "./device.validation";

export function createDeviceRouter(deviceController: DeviceController): Router {
  const router = Router();

  router.get("/", validate(listDevicesSchema), deviceController.getAll);
  router.post("/", validate(createDeviceSchema), deviceController.create);
  router.get("/:id", validate(getDeviceByIdSchema), deviceController.getById);
  router.put("/:id", validate(updateDeviceSchema), deviceController.update);
  router.delete("/:id", validate(deleteDeviceSchema), deviceController.delete);

  return router;
}
