import { AirQualityIndexPrismaRepository } from "../../infrastructure/database/prisma/repositories/aq-index.prisma.repository";
import { AirQualityIndexController } from "./aq-index.controller";
import { createAirQualityIndexRouter } from "./aq-index.routes";
import { AirQualityIndexService } from "./aq-index.service";

const airQualityIndexRepository = new AirQualityIndexPrismaRepository();
const airQualityIndexService = new AirQualityIndexService(
  airQualityIndexRepository,
);
const airQualityIndexController = new AirQualityIndexController(
  airQualityIndexService,
);
const airQualityIndexRouter = createAirQualityIndexRouter(
  airQualityIndexController,
);

export const airQualityIndexModules = {
  repository: airQualityIndexRepository,
  service: airQualityIndexService,
  controller: airQualityIndexController,
  router: airQualityIndexRouter,
};
