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
const { shutDownGracefully } = require("./middleware");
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
    throw new Error("Intentional Server Crash");
    // setTimeout(() => {
    //     throw new Error("Test uncaught exception!");
    // }, 1000);
});

// 404 handler
app.use(notFoundHandler);   
// Global error handler
app.use(globalErrorHandler);

// Graceful shutdown
process.on("SIGTERM", () => shutDownGracefully(0));
process.on("SIGINT", () => shutDownGracefully(0));

process.on("unhandledRejection", (reason, promise) => {
    console.error("💥 Unhandled Rejection:", reason);
    shutDownGracefully(1);
});

process.on("uncaughtException", (err) => {
    console.log("reached uncaught exception handler");
    console.error("💣 Uncaught Exception:", err);
    shutDownGracefully(1);
});

module.exports = app;

