import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes";
import { appEnv } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

const app = express();

const corsOptions: cors.CorsOptions = appEnv.corsOrigins.length
  ? {
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }

        if (appEnv.corsOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error("Not allowed by CORS"));
        }
      },
      credentials: true,
    }
  : { origin: true, credentials: true };

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
