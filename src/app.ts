import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import { errorHandler } from "./shared/middlewares/error.middleware";
import { notFound } from "./shared/middlewares/not-found.middleware";
import { deviceModules } from "./modules/device";
import { requestLogging } from "./shared/middlewares/request-logging.middelware";
import { checkHealthModules } from "./modules/check-health";
import { airQualityIndexModules } from "./modules/aq-index";
import { parameterModules } from "./modules/parameter";
import { dashboardModules } from "./modules/dashboard";

export class App {
  public app: Application;

  constructor() {
    this.app = express();

    this.setupMiddlewares();
    this.setupRoutes();
    this.setupGlobalError();
  }

  private setupMiddlewares() {
    this.app.use(helmet());
    this.app.use(cors());
    this.app.use(express.json());
  }

  private setupRoutes() {
    // Request logging middleware
    this.app.use(requestLogging);

    // Root endpoint
    this.app.use("/", checkHealthModules.router);

    // API Routes
    this.app.use("/api/air-quality-index", airQualityIndexModules.router);
    this.app.use("/api/parameters", parameterModules.router);
    this.app.use("/api/devices", deviceModules.router);
    this.app.use("/api/dashboard", dashboardModules.router);
  }

  private setupGlobalError() {
    // 404 handler
    this.app.use(notFound);

    // Error handler
    this.app.use(errorHandler);
  }
}
