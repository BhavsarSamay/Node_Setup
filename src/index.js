const express = require("express");
const path = require("path");
const helmet = require("helmet");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");
const { isDatabaseConnected } = require("./config/db");
const morgan = require("morgan");
const helper = require("./constants/errorLog");
const swaggerUi = require("swagger-ui-express");
const basicAuth = require("express-basic-auth");
const { swaggerSpec } = require("./swagger");
const redisClient = require("./config/redis");
const client = require("prom-client");

client.collectDefaultMetrics();


(async () => {
  await redisClient.set("test-key", "Hello Redis!");
  const value = await redisClient.get("test-key");
  console.log("Redis Value:", value); // Output: Hello Redis!
})();

const app = express();

const swaggerAuth = basicAuth({
  users: {
    [process.env.SWAGGER_USER || "admin"]:
      process.env.SWAGGER_PASSWORD || "admin@123",
  },
  challenge: true,
  realm: "Node-Setup API Documentation",
});

// Serve Swagger documentation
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

app.get("/", (req, res) => {
  return res.send("Hello there.....👋");
});

// health endpoint reports db readiness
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


// define set limit options
const limiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: "You have exceeded your requests per minute limit.",
});
// Apply the rate limiting middleware to all requests.
app.use(limiter);


// app.use(cookieParser());
app.use(cors());
app.use(helmet());
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: false }));
app.use("/public", express.static(path.join(__dirname, "../public")));
app.use(morgan("dev"));
// app.use(loggingMiddleware);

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

// gate all requests until DB is connected (allow health)


app.use((req, res, next) => {
  const error = new Error("Not Found");
  error.status = 404;
  next(error);
});

app.use(async (error, req, res, next) => {
  res.status(error.status || 500);
  if (error.status) {
    return res.json({
      message: error.message,
    });
  }
  await helper.writeErrorLog(req, error);
  return res.json({
    message: "Internal Server Error",
    error: error.message,
  });
});

module.exports = app;
