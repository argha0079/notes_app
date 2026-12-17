import authRepo from "../repositories/authRepository.js"
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { JWT_SECRET } from "../config/envConfig.js";
class AuthService {

    async issueTokenPair(userId) {

        const accessToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: "15m" });
        const rawRefreshToken = crypto.randomBytes(40).toString("hex");
        const refreshTokenHash = crypto.createHash("sha256").update(rawRefreshToken).digest("hex"); // hash the refresh token before storing it in the database
        await authRepo.createRefreshToken(userId, refreshTokenHash);
        return { accessToken, refreshToken: rawRefreshToken };
    }

    async getUserById(userId) {
        try {
            const user = await authRepo.findUserById(userId);
            if (!user) {
                throw new Error("User not found");
            }
            return { id: user.id, username: user.username, email: user.email };
        } catch (error) {
            throw new Error("Error finding user by id in service layer: " + error.message);
        }
    }

    async registerUser(userData) {
        try {
            const { username, email, password } = userData;
            const user = await authRepo.findUserByEmail(email);
            if (user) {
                throw new Error("User with this email already exists");
            }
            const passwordHash = await bcrypt.hash(password, 10);
            const newUser = await authRepo.createUser({ username, email, passwordHash });
            return { id: newUser.id, username: newUser.username, email: newUser.email };
        } catch (error) {
            throw new Error("Error registering user in service layer: " + error.message);
        }
    }

    async loginUser(loginData) {
        try {
            //check if user exists
            const { email, password } = loginData;
            const user = await authRepo.findUserByEmail(email);
            if (!user) {
                throw new Error("User with this email does not exist");
            }
            //check if password is correct
            const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
            if (!isPasswordValid) {
                throw new Error("Invalid password");
            }
            //issue access token and refresh token
            const tokens = await this.issueTokenPair(user.id);
            return {
                user: { id: user.id, username: user.username, email: user.email },
                ...tokens
            };
        } catch (error) {
            throw new Error("Error logging in user in service layer: " + error.message);
        }
    }

    async refresh(rawRefreshToken) {
        if (!rawRefreshToken) {
            throw new Error("Refresh token is required");
        }
        try {
            const hashedToken = crypto.createHash("sha256").update(rawRefreshToken).digest("hex");
            const storedToken = await authRepo.findByHash(hashedToken);
            if (!storedToken) {
                throw new Error("Invalid refresh token");
            }
            if (new Date(storedToken.expiresAt) <= new Date()) {
                await authRepo.deleteByHash(hashedToken);
                throw new Error("Refresh token has expired");
            }
            // rotate the tokens
            await authRepo.deleteByHash(hashedToken); // Invalidate the used refresh token
            return await this.issueTokenPair(storedToken.userId); // Issue a new access token and refresh token
        } catch (error) {
            throw new Error("Error refreshing token in service layer: " + error.message);
        }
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