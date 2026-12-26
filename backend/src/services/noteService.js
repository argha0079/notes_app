import noteRepo from "../repositories/noteRepository.js";

function toNoteResponse(note) {
    if (!note) return null;
    const { body, ...noteData } = note;
    return { ...noteData, content: body ?? "" };
}

class NoteService {
    async createNote({ userId, title, content }) {
        const note = await noteRepo.create({
            userId,
            title,
            body: content,
        });
        return toNoteResponse(note);
    }

    async getAllNotesByUserId(userId) {
        const notes = await noteRepo.getAllNotesByUserId(userId);
        return notes.map(toNoteResponse);
    }

    async getNoteById(userId, noteId) {
        return toNoteResponse(await noteRepo.getNoteById(userId, noteId));
    }

    async updateNote(userId, noteId, changes) {
        const repositoryChanges = {};
        if (Object.hasOwn(changes, "title")) repositoryChanges.title = changes.title;
        if (Object.hasOwn(changes, "content")) repositoryChanges.body = changes.content;
        return toNoteResponse(await noteRepo.update(userId, noteId, repositoryChanges));
    }

    async deleteNote(userId, noteId) {
        return await noteRepo.delete(userId, noteId);
    }
}

export default new NoteService();
