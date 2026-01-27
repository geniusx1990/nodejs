const path = require("path");
const fs = require("fs");
const winston = require("winston");

function ensureLogDir() {
    const dir = path.join(process.cwd(), "logs");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    return dir;
}

function createLogger() {
    const env = process.env.NODE_ENV || "development";

    if (env === "development" || env === "test") {
        return winston.createLogger({
            level: "debug",
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.timestamp(),
                winston.format.printf(({ level, message, timestamp, ...meta }) => {
                    const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
                    return `[${timestamp}] ${level}: ${message}${metaStr}`;
                })
            ),
            transports: [new winston.transports.Console()],
        });
    }

    const logDir = ensureLogDir();

    return winston.createLogger({
        level: "info",
        format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json()
        ),
        transports: [
            new winston.transports.File({
                filename: path.join(logDir, "combined.log"),
            }),
            new winston.transports.File({
                filename: path.join(logDir, "error.log"),
                level: "error",
            }),
        ],
    });
}

module.exports = { createLogger };
