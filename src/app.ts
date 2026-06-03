import express from "express";
import cors from "cors";
import "dotenv/config";

import authRoutes from "./routes/auth.routes";
import habitRoutes from "./routes/habit.routes";
import { apiLimiter } from "./middleware/rateLimiter";
import { sendError } from "./utils/response";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger";

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(apiLimiter);

// Health check
app.get("/health", (_req, res) => {
  res.json({ success: true, message: "Habit Tracker API is running 🚀" });
});

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: "Habit Tracker API Docs",
    customCss: ".swagger-ui .topbar { display: none }",
    swaggerOptions: {
      persistAuthorization: true, // keeps token after page refresh
    },
  })
);

// Routes
app.use("/auth", authRoutes);
app.use("/habits", habitRoutes);


// 404 handler
app.use((_req, res) => {
  sendError(res, "Route not found.", 404);
});

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack);
  sendError(res, "Internal server error.", 500);
});

export default app;
