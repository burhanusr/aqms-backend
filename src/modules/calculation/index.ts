import { CalculationPrismaRepository } from "../../infrastructure/database/prisma/repositories/calculation.prisma.repository";
import { CalculationController } from "./calculation.controller";
import { createCalculationRouter } from "./calculation.routes";
import { CalculationService } from "./calculation.service";

const calculationRepository = new CalculationPrismaRepository();
const calculationService = new CalculationService(calculationRepository);
const calculationController = new CalculationController(calculationService);
const calculationRouter = createCalculationRouter(calculationController);

export const calculationModules = {
  repository: calculationRepository,
  service: calculationService,
  controller: calculationController,
  router: calculationRouter,
};
