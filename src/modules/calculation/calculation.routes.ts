import { Router } from "express";
import { CalculationController } from "./calculation.controller";
import { validate } from "../../shared/middlewares/validate.middleware";
import { processTelemetrySchema } from "./calculation.validation";

export function createCalculationRouter(
  calculationController: CalculationController,
): Router {
  const router = Router();

  // Manually process telemetry (for testing)
  router.post(
    "/process",
    validate(processTelemetrySchema),
    calculationController.processTelemetry,
  );

  return router;
}
