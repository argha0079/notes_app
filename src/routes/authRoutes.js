import { Router } from "express";
import { requireAuth } from "../middlewares/authMiddleware.js";
import { registerUser, loginUser, logoutUser, refresh, getCurrentUser } from "../controllers/authController.js";

const authRouter = Router();

authRouter.post("/register", registerUser);
authRouter.post("/login", loginUser);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logoutUser);
authRouter.get("/me", requireAuth, getCurrentUser);
export default authRouter;