import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/envConfig.js";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/errors/app-error.js";

export function requireAuth(req, res, next) {
    const token = req.cookies?.accessToken;
    if (!token) {
        throw new AppError(
            "AuthenticationError",
            "Access token is missing",
            "Authentication token was not provided",
            StatusCodes.UNAUTHORIZED,
            "ACCESS_TOKEN_MISSING",
        );
    }

    let payload;
    try {
        payload = jwt.verify(token, JWT_SECRET);
    } catch (error) {
        throw new AppError(
            "AuthenticationError",
            "Invalid access token",
            error.message,
            StatusCodes.UNAUTHORIZED,
            "ACCESS_TOKEN_INVALID",
        );
    }

    if (
        typeof payload !== "object" ||
        payload === null ||
        !Number.isInteger(payload.userId) ||
        payload.userId <= 0
    ) {
        throw new AppError(
            "AuthenticationError",
            "Invalid access token",
            "Access token payload is invalid",
            StatusCodes.UNAUTHORIZED,
            "ACCESS_TOKEN_INVALID",
        );
    }

    req.userId = payload.userId;
    next();
}
