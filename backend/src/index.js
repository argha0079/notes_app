import path from "node:path";
import express from "express";
// import morgan from "morgan";
import { attachCorrelationId, getCorrelationId } from "./middlewares/correlationIdMiddleware.js";
import cookieParser from "cookie-parser";
import { PORT } from "./config/envConfig.js";
import { prisma } from "./config/dbConfig.js";
import apiRouter from "./routes/apiRoutes.js";
import { StatusCodes } from "http-status-codes";
import errorHandler from "./middlewares/globalErrorHandler.js";


async function setupAndStartServer() {

    const app = express();
    const publicDir = path.resolve("public");

    // app.use(morgan("dev"));
    app.use(attachCorrelationId); // attach correlation Id to each request
    app.use(cookieParser());
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.use("/api", apiRouter);

    app.get("/health", (req, res) => {
        res.status(StatusCodes.OK).json({
            status: "Ok",
            uptime: process.uptime(),
            timestamp: new Date().toISOString(),
        });
    });

    app.use(express.static(publicDir));

    app.get("/{*splat}", (req, res, next) => {
        if (req.path.startsWith("/api/")) {
            return next();
        }
        return res.sendFile(path.join(publicDir, "index.html"));
    });

    app.use(errorHandler);

    app.listen(PORT, async () => {
        await prisma.$queryRaw`SELECT 1`; 
        console.log(`Database connection established successfully`);
        console.log(`Server listening on port ${PORT}, correleationid: ${getCorrelationId()}`);
    });
}
setupAndStartServer();
