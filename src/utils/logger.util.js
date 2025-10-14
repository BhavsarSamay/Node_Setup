const winston = require("winston");
const path = require("path");

// Ensure logs folder exists
const logDir = path.join(__dirname, "../../logs");
// console.log(logDir, " logDir");
const logger = winston.createLogger({
    level: "info",
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        new winston.transports.Console(), // logs to console
        new winston.transports.File({
            filename: path.join(logDir, "error.log"),
            level: "error", // only error level logs
        }),
        new winston.transports.File({
            filename: path.join(logDir, "combined.log"), // all logs
        }),
    ],
});
// console.log(logger, " logger");
console.log("Logger initialized");
module.exports = logger;