import { ParameterPrismaRepository } from "../../infrastructure/database/prisma/repositories/parameter.prisma.repository";
import { ParameterController } from "./parameter.controller";
import { createParameterRouter } from "./parameter.routes";
import { ParameterService } from "./parameter.service";

const parameterRepository = new ParameterPrismaRepository();
const parameterService = new ParameterService(parameterRepository);
const parameterController = new ParameterController(parameterService);
const parameterRouter = createParameterRouter(parameterController);

export const parameterModules = {
  repository: parameterRepository,
  service: parameterService,
  controller: parameterController,
  router: parameterRouter,
};
