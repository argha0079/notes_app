import { prisma } from "../config/dbConfig.js";

class AuthRepository {

    async createRefreshToken(userId, refreshTokenHash) {
        try {
            const token = await prisma.refreshToken.create({
                data: {
                    userId,
                    tokenHash: refreshTokenHash,
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
                }
            });
        } catch (error) {
            throw new Error("Error creating refresh token in repository: " + error.message);
        }
    }
    async findByHash(tokenHash) {
        return prisma.refreshToken.findUnique({
            where: { tokenHash },
        });
    }

    async deleteByHash(tokenHash) {
        return prisma.refreshToken.deleteMany({
            where: { tokenHash },
        });
    }

    async deleteAllForUser(userId) {
        return prisma.refreshToken.deleteMany({
            where: { userId },
        });
    }

    async findUserById(userId)  {
        try{
            const user = await prisma.user.findUnique({
                where: {id: userId}
            });
            return user;
        } catch (error) {
            throw new Error("Error finding user by id in repository: " + error.message);
        }
    }

    async findUserByEmail(email) {
        try {
            const user = await prisma.user.findUnique({
                where: { email }
            });
            return user;
        } catch (error) {
            throw new Error("Error finding user by email in repository: " + error.message);
        }
    }

    async createUser(userData) {
        try {
            const user = await prisma.user.create({
                data: userData
            });
            return user;
        } catch (error) {
            throw new Error("Error creating user in repository: " + error.message);
        }
    }
}
export default new AuthRepository();