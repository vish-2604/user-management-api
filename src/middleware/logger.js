// src/middleware/logger.js
const fs = require("fs");
const path = require("path");

// Ensure logs directory exists
const logsDir = path.join(__dirname, "../../logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logStream = fs.createWriteStream(path.join(logsDir, "api.log"), {
  flags: "a",
});

/**
 * Custom logging middleware
 * Logs method, URL, status, response time, and IP for every request
 */
const logger = (req, res, next) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const ip = req.ip || req.connection.remoteAddress;
    const logEntry = `[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms - IP: ${ip}\n`;

    // Write to log file
    logStream.write(logEntry);

    // Also output to console with color-coded status
    const statusColor =
      res.statusCode >= 500
        ? "\x1b[31m" // red
        : res.statusCode >= 400
        ? "\x1b[33m" // yellow
        : res.statusCode >= 200
        ? "\x1b[32m" // green
        : "\x1b[36m"; // cyan

    console.log(
      `${statusColor}[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms\x1b[0m`
    );
  });

  next();
};

module.exports = logger;
