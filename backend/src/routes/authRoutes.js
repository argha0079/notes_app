import { Router } from "express";
import { requireAuth } from "../middlewares/authMiddleware.js";
import {
    registerUser,
    loginUser,
    logoutUser,
    refresh,
    getCurrentUser,
} from "../controllers/authController.js";
import { validate } from "../middlewares/zodValidator.js";
import { signupSchema, loginSchema } from "../utils/zodSchema.js";

const authRouter = Router();

authRouter.post("/register", validate(signupSchema), registerUser);
authRouter.post("/login", validate(loginSchema), loginUser);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logoutUser);
authRouter.get("/me", requireAuth, getCurrentUser);
export default authRouter;
