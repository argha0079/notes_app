import { prisma } from "../config/dbConfig.js";

class AuthRepository {
    async createRefreshToken(userId, refreshTokenHash) {
        await prisma.refreshToken.create({
            data: {
                userId,
                tokenHash: refreshTokenHash,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });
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

    async findUserById(userId) {
        return prisma.user.findUnique({
            where: { id: userId },
        });
    }

    async findUserByEmail(email) {
        return prisma.user.findUnique({
            where: { email },
        });
    }

    async createUser(userData) {
        return prisma.user.create({
            data: userData,
        });
    }
}
export default new AuthRepository();
