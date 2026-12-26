import authRepo from "../repositories/authRepository.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { JWT_SECRET } from "../config/envConfig.js";
import { StatusCodes } from "http-status-codes";
import ServiceError from "../utils/errors/service-error.js";
class AuthService {
    async issueTokenPair(userId) {
        const accessToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: "15m" });
        const rawRefreshToken = crypto.randomBytes(40).toString("hex");
        const refreshTokenHash = crypto.createHash("sha256").update(rawRefreshToken).digest("hex"); // hash the refresh token before storing it in the database
        await authRepo.createRefreshToken(userId, refreshTokenHash);
        return { accessToken, refreshToken: rawRefreshToken };
    }

    async getUserById(userId) {
        const user = await authRepo.findUserById(userId);
        if (!user) {
            throw new ServiceError(
                "User not found",
                "The requested user does not exist",
                StatusCodes.NOT_FOUND,
                "USER_NOT_FOUND",
            );
        }
        return { id: user.id, username: user.username, email: user.email };
    }

    async registerUser(userData) {
        const { username, email, password } = userData;
        const user = await authRepo.findUserByEmail(email);
        if (user) {
            throw new ServiceError(
                "User with this email already exists",
                "A user is already registered with this email",
                StatusCodes.CONFLICT,
                "USER_ALREADY_EXISTS",
            );
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const newUser = await authRepo.createUser({ username, email, passwordHash });
        return { id: newUser.id, username: newUser.username, email: newUser.email };
    }

    async loginUser(loginData) {
        const { email, password } = loginData;
        const user = await authRepo.findUserByEmail(email);
        if (!user) {
            throw new ServiceError(
                "Invalid email or password",
                "The provided credentials are invalid",
                StatusCodes.UNAUTHORIZED,
                "INVALID_CREDENTIALS",
            );
        }
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new ServiceError(
                "Invalid email or password",
                "The provided credentials are invalid",
                StatusCodes.UNAUTHORIZED,
                "INVALID_CREDENTIALS",
            );
        }
        const tokens = await this.issueTokenPair(user.id);
        return {
            user: { id: user.id, username: user.username, email: user.email },
            ...tokens,
        };
    }

    async refresh(rawRefreshToken) {
        if (!rawRefreshToken) {
            throw new ServiceError(
                "Refresh token is required",
                "Refresh token was not provided",
                StatusCodes.BAD_REQUEST,
                "REFRESH_TOKEN_MISSING",
            );
        }
        const hashedToken = crypto.createHash("sha256").update(rawRefreshToken).digest("hex");
        const storedToken = await authRepo.findByHash(hashedToken);
        if (!storedToken) {
            throw new ServiceError(
                "Invalid refresh token",
                "Refresh token is invalid",
                StatusCodes.UNAUTHORIZED,
                "REFRESH_TOKEN_INVALID",
            );
        }
        if (new Date(storedToken.expiresAt) <= new Date()) {
            await authRepo.deleteByHash(hashedToken);
            throw new ServiceError(
                "Refresh token has expired",
                "Refresh token has expired",
                StatusCodes.UNAUTHORIZED,
                "REFRESH_TOKEN_EXPIRED",
            );
        }
        await authRepo.deleteByHash(hashedToken);
        return await this.issueTokenPair(storedToken.userId);
    }

    async logout(rawRefreshToken) {
        if (!rawRefreshToken) return;
        // Hash the refresh token before deleting it from the database
        const hashedToken = crypto.createHash("sha256").update(rawRefreshToken).digest("hex");
        //delete the refresh token from the database
        await authRepo.deleteByHash(hashedToken);
    }
}
export default new AuthService();
