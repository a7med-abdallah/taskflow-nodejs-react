import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { HTTP } from "./config/constants.js";
import { localeMiddleware } from "./middlewares/locale.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import apiRoutes from "./routes/index.js";

const app = express();

// Behind a reverse proxy (Render/Railway/Nginx): trust the first hop for req.ip & https.
app.set("trust proxy", 1);

// Security & parsing
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: HTTP.JSON_LIMIT }));
app.use(cookieParser());
app.use(localeMiddleware);
app.use(pinoHttp({ logger, autoLogging: env.NODE_ENV !== "test" }));

// Routes
app.use("/api", apiRoutes);
// 404 + global error handler
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
