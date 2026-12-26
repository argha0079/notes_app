import { Router } from "express";
import authRouter from "./authRoutes.js";
import noteRouter from "./noteRoutes.js";
const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/notes", noteRouter);

export default apiRouter;
