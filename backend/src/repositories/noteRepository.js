import { prisma } from "../config/dbConfig.js";

class NoteRepository {
    async getAllNotesByUserId(userId) {
        return prisma.note.findMany({
            where: {
                userId,
            },
            orderBy: { updatedAt: "desc" },
        });
    }

    async getNoteById(userId, noteId) {
        return prisma.note.findFirst({
            where: {
                id: noteId,
                userId,
            },
        });
    }

    async create(noteData) {
        return prisma.note.create({
            data: noteData,
        });
    }

    async update(userId, noteId, changes) {
        const { count } = await prisma.note.updateMany({
            where: { id: noteId, userId },
            data: changes,
        });
        if (count === 0) return null;
        return this.getNoteById(userId, noteId);
    }

    async delete(userId, noteId) {
        const { count } = await prisma.note.deleteMany({
            where: { id: noteId, userId },
        });
        return count > 0;
    }
}
export default new NoteRepository();
