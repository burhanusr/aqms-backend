import { Router } from "express";
import { ParameterController } from "./parameter.controller";
import { validate } from "../../shared/middlewares/validate.middleware";
import {
  createParameterSchema,
  updateParameterSchema,
  getParameterByIdSchema,
  deleteParameterSchema,
  listParametersSchema,
  listParametersPaginatedSchema,
} from "./parameter.validation";

export function createParameterRouter(
  parameterController: ParameterController,
): Router {
  const router = Router();

  router.get(
    "/all",
    validate(listParametersSchema),
    parameterController.getAll,
  );

  router.get(
    "/pollutants",
    validate(listParametersPaginatedSchema),
    parameterController.getPollutants,
  );

  router.get(
    "/environments",
    validate(listParametersPaginatedSchema),
    parameterController.getEnvironment,
  );

  router.post("/", validate(createParameterSchema), parameterController.create);

  router.get(
    "/:id",
    validate(getParameterByIdSchema),
    parameterController.getById,
  );

  router.put(
    "/:id",
    validate(updateParameterSchema),
    parameterController.update,
  );

  router.delete(
    "/:id",
    validate(deleteParameterSchema),
    parameterController.delete,
  );

  return router;
}
