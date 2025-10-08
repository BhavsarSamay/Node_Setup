const express = require("express");
const path = require("path");
const helmet = require("helmet");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");
const { isDatabaseConnected } = require("./config/db");
const morgan = require("morgan");
const swaggerUi = require("swagger-ui-express");
const basicAuth = require("express-basic-auth");
const { swaggerSpec } = require("./swagger");
const redisClient = require("./config/redis");
const client = require("prom-client");
const compression = require("compression");
const { notFoundHandler, globalErrorHandler } = require("./middleware/errorHandler");

const app = express();

client.collectDefaultMetrics();

(async () => {
    try {
        await redisClient.set("test-key", "Hello Redis!");
        const value = await redisClient.get("test-key");
        console.log("Redis Value:", value);
    } catch (err) {
        console.error("Redis Connection Error:", err.message);
    }
})();

const swaggerAuth = basicAuth({
    users: {
        [process.env.SWAGGER_USER || "admin"]:
            process.env.SWAGGER_PASSWORD || "admin@123",
    },
    challenge: true,
    realm: "Node-Setup API Documentation",
});

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: false }));
app.use(morgan("dev"));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../views"));
app.use("/public", express.static(path.join(__dirname, "../public")));

app.use(
    "/api-docs",
    swaggerAuth,
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
        explorer: true,
        customCss: ".swagger-ui .topbar { display: none }",
        customSiteTitle: "Node-Setup Grove API Documentation",
    })
);

app.get("/", (req, res) => res.send("Hello there.....👋"));

app.get("/health", (req, res) => {
    return res.status(200).json({
        status: "ok",
        dbConnected: isDatabaseConnected(),
        runMode: process.env.RUN_MODE,
    });
});

app.get("/metrics", async (req, res) => {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
});

const limiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    limit: 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: "You have exceeded your requests per minute limit.",
});

app.use(limiter);

app.use(function (req, res, next) {
    if (req.path === "/health") return next();
    if (!isDatabaseConnected()) {
        return res
            .status(503)
            .json({ message: "Service Unavailable: database not connected" });
    }
    next();
});

app.use("/api", require("./routes"));

app.post("/error", (req, res) => {
    console.log("Crashing server intentionally");
    process.exit(1);
});

// 404 handler
app.use(notFoundHandler);   
// Global error handler
app.use(globalErrorHandler);

// Graceful shutdown
process.on("SIGTERM", async () => {
    console.log("Shutting down gracefully...");
    try {
        await redisClient.quit();
        console.log("Redis connection closed.");
    } catch (err) {
        console.error("Error closing Redis:", err.message);
    }
    process.exit(0);
});

process.on("SIGINT", async () => {
    console.log("Closing connections...");
    await redisClient.quit();
    process.exit(0);
});

module.exports = app;
