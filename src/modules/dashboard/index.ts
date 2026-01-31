import { DashboardPrismaRepository } from "../../infrastructure/database/prisma/repositories/dashboard.prisma.repository";
import { DashboardController } from "./dashboard.controller";
import { createDashboardRouter } from "./dashboard.routes";
import { DashboardService } from "./dashboard.service";

// Initialize repository
const repository = new DashboardPrismaRepository();

// Initialize service
const service = new DashboardService(repository);
const controller = new DashboardController(service);
const router = createDashboardRouter(controller);

export const dashboardModules = {
  repository,
  service,
  controller,
  router,
};
