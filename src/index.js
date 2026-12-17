import express from "express"
import { PORT } from "./config/envConfig.js";
import { connectDatabase } from "./config/dbConfig.js";

async function setupAndStartServer() {

    const app = express();

    await connectDatabase();
    console.log("[Server]: Database connected successfully");

    app.use(express.json());
    app.use(express.urlencoded( { extended: true } ));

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