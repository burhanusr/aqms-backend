import { Router } from "express";
import { AirQualityIndexController } from "./aq-index.controller";
import { validate } from "../../shared/middlewares/validate.middleware";
import {
  getAirQualityIndexByIdSchema,
  listAirQualityIndicesSchema,
} from "./aq-index.validation";

export function createAirQualityIndexRouter(
  airQualityIndexController: AirQualityIndexController,
): Router {
  const router = Router();

  router.get(
    "/",
    validate(listAirQualityIndicesSchema),
    airQualityIndexController.getAll,
  );

  router.get(
    "/:id",
    validate(getAirQualityIndexByIdSchema),
    airQualityIndexController.getById,
  );

  return router;
}
