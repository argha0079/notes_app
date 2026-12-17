import express from "express"
import cookieParser from "cookie-parser";
import { PORT } from "./config/envConfig.js";
import { connectDatabase } from "./config/dbConfig.js";
import apiRouter from "./routes/apiRoutes.js";
async function setupAndStartServer() {

    const app = express();

    await connectDatabase();
    console.log("[Server]: Database connected successfully");

    app.use(cookieParser());
    app.use(express.json());
    app.use(express.urlencoded( { extended: true } ));

    app.use("/api", apiRouter);

    app.get("/health", (req, res) => {
        res.status(200).json({
            status: "Ok",
            uptime: process.uptime(),
            timestamp: new Date().toISOString()

        })
    })
    app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`);
    })
}
setupAndStartServer();