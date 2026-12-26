
const winston = require("winston");
const path = require("path");
const fs = require("fs");

const logDirectory = path.join(process.cwd(), "logs");

// Create logs directory if it doesn't exist
if (!fs.existsSync(logDirectory)) {
  fs.mkdirSync(logDirectory, { recursive: true });
}

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",

  format: winston.format.combine(
    winston.format.timestamp({
      format: "YYYY-MM-DD HH:mm:ss"
    }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),

  defaultMeta: {
    service: "user-service"
  },

  transports: [
    // Store all logs
    new winston.transports.File({
      filename: path.join(logDirectory, "combined.log")
    }),

    // Store only error logs
    new winston.transports.File({
      filename: path.join(logDirectory, "error.log"),
      level: "error"
    }),

    // Display logs in terminal
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

module.exports = logger;
