import http from "http";
import app from "./app";
import { connectDatabase } from "./config/database";
import { appEnv } from "./config/env";
import { logger } from "./utils/logger";

const server = http.createServer(app);

const start = async () => {
  try {
    await connectDatabase();
    server.listen(appEnv.port, () => {
      logger.info(`Backend listening on port ${appEnv.port}`);
    });
  } catch (error) {
    logger.error("Failed to start server", error);
    process.exit(1);
  }
};

start();

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled rejection", reason);
});

process.on("SIGTERM", () => {
  logger.info("SIGTERM received, shutting down gracefully");
  server.close(() => {
    logger.info("HTTP server closed");
  });
});
