import mongoose from "mongoose";
import { appEnv } from "./env";

mongoose.set("strictQuery", true);

export const connectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(appEnv.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
};

export const disconnectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
