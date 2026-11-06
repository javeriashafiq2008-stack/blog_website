const path = require("path");
const express = require("express");
const cors = require("cors");
const sequelize = require("./config/db_config.cjs");
const appRouter = require("./Routes/UserRouter.cjs");
const BlogRouter = require("./Routes/BlogRouter.cjs");

const app = express();

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

const configuredOrigins = String(process.env.CLIENT_ORIGIN || "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        configuredOrigins.includes("*") ||
        configuredOrigins.includes(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);

// Absolute paths keep uploads working no matter where node is started from.
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const healthCheck = async (req, res) => {
  const payload = {
    status: "ok",
    service: "readium-api",
    timestamp: new Date().toISOString(),
  };

  try {
    await sequelize.authenticate();
    return res.status(200).json({ ...payload, database: "connected" });
  } catch (error) {
    return res.status(503).json({
      ...payload,
      status: "degraded",
      database: "unavailable",
      message: error.message,
      hint: "Start MySQL in the XAMPP Control Panel, then run `npm run db:setup` in backend/.",
    });
  }
};

app.get("/health", healthCheck);
app.get("/blogapp/health", healthCheck);

app.use("/blogapp/users", appRouter);
app.use("/blogapp/blogs", BlogRouter);

// Helpful JSON 404s for typo'd API routes instead of Express HTML.
app.use((req, res, next) => {
  if (req.path.startsWith("/blogapp")) {
    return res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
  }
  return next();
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error("Unhandled API error:", error);
  return res
    .status(error.status || 500)
    .json({ message: error.message || "Internal server error" });
});

module.exports = app;
