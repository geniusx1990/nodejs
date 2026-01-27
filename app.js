require("dotenv").config();
const express = require("express");
const statusMonitor = require("express-status-monitor");
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./swagger");
const { createLogger } = require("./utils/logger");
const { requestLogger } = require("./middleware/requestLogger");
const { authenticateJWT } = require("./middleware/authenticate");
const { authorizeRoles } = require("./middleware/authorize");

const createAuthRouter = require("./routes/auth");
const createStudentsRouter = require("./routes/students");
const createGradesRouter = require("./routes/grades");

function createApp(db) {
    const app = express();
    const logger = createLogger();
    var compression = require('compression')

    app.use(express.json());
    app.use(requestLogger(logger));
    app.use(compression());

    // monitoring
    app.use("/admin/status", authenticateJWT, authorizeRoles("teacher", "admin"), statusMonitor());

    // swagger
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

    // public
    app.use("/api/auth", createAuthRouter(db));

    // protected
    app.use(authenticateJWT);
    app.use("/api/students", createStudentsRouter(db));
    app.use("/api/grades", createGradesRouter(db));

    // errors
    app.use((err, req, res, next) => {
        logger.error("unhandled_error", { message: err.message, stack: err.stack });
        res.status(500).json({ error: "InternalError", message: err.message || "Unknown error" });
    });

    return app;
}

module.exports = { createApp };
