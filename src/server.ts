import { App } from "./app";
import { appConfig, mqttConfig } from "./config";
import logger from "./infrastructure/logger/winston";
import { startMQTT, stopMQTT } from "./infrastructure/mqtt";
import {
  connectDatabase,
  disconnectDatabase,
} from "./infrastructure/database/prisma";

class Server {
  private app: App;

  constructor() {
    this.app = new App();
  }

  async start(): Promise<void> {
    try {
      // Connect to database
      await connectDatabase();

      // Connect to MQTT broker
      startMQTT();

      this.app.app.listen(appConfig.port, () => {
        logger.info(`Server running on port: ${appConfig.port}`);
        logger.info(`Environment: ${appConfig.env}`);
        logger.info(`MQTT Broker: ${mqttConfig.brokerUrl.padEnd(35)}`);
      });

      // Handle process signals
      process.on("SIGTERM", () => this.gracefulShutdown("SIGTERM"));
      process.on("SIGINT", () => this.gracefulShutdown("SIGINT"));

      // Handle uncaught exceptions
      process.on("uncaughtException", (error) => {
        logger.error("Uncaught Exception:", error);
        this.gracefulShutdown("uncaughtException");
      });

      // Handle unhandled promise rejections
      process.on("unhandledRejection", (reason, promise) => {
        logger.error("Unhandled Rejection at:", { promise, reason });
        this.gracefulShutdown("unhandledRejection");
      });
    } catch (error) {
      logger.error("Failed to start server:", error);
      process.exit(1);
    }
  }

  private async gracefulShutdown(signal: string) {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    try {
      // Disconnect MQTT
      stopMQTT();
      logger.info("MQTT client disconnected");

      // Disconnect database
      await disconnectDatabase();

      logger.info("Graceful shutdown completed");
      process.exit(0);
    } catch (error) {
      logger.error("Error during shutdown:", error);
      process.exit(1);
    }
  }
}

// Start the server
const server = new Server();
server.start();
