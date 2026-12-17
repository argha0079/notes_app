import { Router } from "express";
import { requireAuth } from "../middlewares/authMiddleware.js";

const noteRouter = Router();

noteRouter.use(requireAuth);
// noteRouter.get("/", );
export default noteRouter;