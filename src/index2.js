
import express from "express";
import path from "path";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { isDatabaseConnected } from "./config/db.js";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import basicAuth from "express-basic-auth";
import { swaggerSpec } from "./swagger.js";
import redisClient from "./config/redis.js";
import client from "prom-client";
import compression from "compression";
import { notFoundHandler, globalErrorHandler } from "./middleware/errorHandler.js";
import { shutDownGracefully } from "./middleware/index.js"; // make sure index.js exists
import routes from "./routes/index.js"; // update according to your routes file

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
// app.set("views", path.join(__dirname, "../views"));
app.set("views", path.join(path.dirname(new URL(import.meta.url).pathname), "../views"));
// app.use("/public", express.static(path.join(__dirname, "../public")));
app.use("/public", express.static(path.join(path.dirname(new URL(import.meta.url).pathname), "../public")));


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

app.use("/api", routes);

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

// module.exports = app;
export default app;

