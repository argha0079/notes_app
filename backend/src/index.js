import path from "node:path";
import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { PORT } from "./config/envConfig.js";
import { connectDatabase } from "./config/dbConfig.js";
import apiRouter from "./routes/apiRoutes.js";
import { StatusCodes } from "http-status-codes";
import errorHandler from "./middlewares/globalErrorHandler.js";
async function setupAndStartServer() {
    const app = express();

    await connectDatabase();
    console.log("[Server]: Database connected successfully");

    const publicDir = path.resolve("public");

    app.use(morgan("dev"));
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

    app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`);
    });
}
setupAndStartServer();
