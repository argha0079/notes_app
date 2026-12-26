import authService from "../services/authService.js";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/errors/app-error.js";

export async function getCurrentUser(req, res) {
    const userId = req.userId;
    const user = await authService.getUserById(userId);
    return res.status(StatusCodes.OK).json({
        data: { id: user.id, username: user.username, email: user.email },
        success: true,
        message: "Current user fetched successfully",
        err: {},
    });
}

export async function registerUser(req, res) {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        throw new AppError(
            "ValidationError",
            "All fields are required",
            "Username, email, and password are required",
            StatusCodes.BAD_REQUEST,
            "MISSING_REQUIRED_FIELDS",
        );
    }
    const newUser = await authService.registerUser({ username, email, password });
    return res.status(StatusCodes.CREATED).json({
        data: newUser,
        success: true,
        message: "User registered successfully",
        err: {},
    });
}

export async function refresh(req, res) {
    const rawRefreshToken = req.cookies?.refreshToken;
    if (!rawRefreshToken) {
        throw new AppError(
            "AuthenticationError",
            "Refresh token is required",
            "Refresh token was not provided",
            StatusCodes.BAD_REQUEST,
            "REFRESH_TOKEN_MISSING",
        );
    }
    const tokens = await authService.refresh(rawRefreshToken);
    res.cookie("refreshToken", tokens.refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie("accessToken", tokens.accessToken, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/",
        maxAge: 15 * 60 * 1000,
    });

    return res.status(StatusCodes.OK).json({
        data: {},
        success: true,
        message: "Tokens refreshed successfully",
        err: {},
    });
}

export async function loginUser(req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
        throw new AppError(
            "ValidationError",
            "Email and password are required",
            "Email and password are required",
            StatusCodes.BAD_REQUEST,
            "MISSING_REQUIRED_FIELDS",
        );
    }

    const existingUser = await authService.loginUser({ email, password });

    res.cookie("refreshToken", existingUser.refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie("accessToken", existingUser.accessToken, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/",
        maxAge: 15 * 60 * 1000,
    });

    return res.status(StatusCodes.OK).json({
        data: {},
        success: true,
        message: "User logged in successfully",
        err: {},
    });
}

export async function logoutUser(req, res) {
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken) {
        await authService.logout(refreshToken);
    }

    res.clearCookie("refreshToken", { path: "/" });
    res.clearCookie("accessToken", { path: "/" });

    return res.status(StatusCodes.OK).json({
        data: {},
        success: true,
        message: "User logged out successfully",
        err: {},
    });
}
