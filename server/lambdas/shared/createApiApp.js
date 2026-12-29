import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { errorResponse } from "../../utils/response.js";
import { handleRazorpayError } from "../../utils/razorpayErrorHandler.js";

export function createApiApp(configureRoutes) {
  const app = express();
  const clientOrigins = new Set(
    [
      process.env.CLIENT_ORIGIN?.replace(/\/$/, ""),
      "https://app.cloudvault.varunmendre.cloud",
    ].filter(Boolean)
  );

  app.set("trust proxy", 1);
  app.use(cookieParser(process.env.MY_SECRET_KEY));
  app.use(
    express.json({
      verify: (req, res, buf) => {
        req.rawBody = buf;
      },
    })
  );
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          "frame-ancestors": ["'self'", ...clientOrigins],
        },
      },
    })
  );
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || clientOrigins.has(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error("Not allowed by CORS"));
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
      credentials: true,
    })
  );
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: "draft-8",
      legacyHeaders: false,
    })
  );

  configureRoutes(app);

  app.use((err, req, res, next) => {
    console.error(err);

    if (res.headersSent) {
      return next(err);
    }

    const processedErr = handleRazorpayError(err);
    const status = processedErr.statusCode || processedErr.status || 500;
    const extra = {};
    if (processedErr.data) extra.data = processedErr.data;
    if (processedErr.fieldErrors) extra.fieldErrors = processedErr.fieldErrors;

    return errorResponse(res, processedErr, status, extra);
  });

  return app;
}
