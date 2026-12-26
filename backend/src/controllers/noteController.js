import { StatusCodes } from "http-status-codes";
import AppError from "../utils/errors/app-error.js";
import noteService from "../services/noteService.js";

function parseNoteId(value) {
    const noteId = Number(value);
    return Number.isInteger(noteId) && noteId > 0 ? noteId : null;
}

function noteNotFoundError() {
    return new AppError(
        "NotFoundError",
        "Note not found",
        "The requested note does not exist",
        StatusCodes.NOT_FOUND,
        "NOTE_NOT_FOUND",
    );
}

export async function createNote(req, res) {
    const { title, content } = req.body;

    const newNote = await noteService.createNote({
        userId: req.userId,
        title,
        content,
    });
    return res.status(StatusCodes.CREATED).json({
        data: newNote,
        success: true,
        message: "Note created successfully",
        err: {},
    });
}

export async function getAllNotes(req, res) {
    const notes = await noteService.getAllNotesByUserId(req.userId);
    return res.status(StatusCodes.OK).json({
        data: notes,
        success: true,
        message: "Notes fetched successfully",
        err: {},
    });
}

export async function getNoteById(req, res) {
    const noteId = parseNoteId(req.params.noteId);
    if (!noteId) {
        throw new AppError(
            "ValidationError",
            "A valid note ID is required",
            "Note ID must be a positive integer",
            StatusCodes.BAD_REQUEST,
            "INVALID_NOTE_ID",
        );
    }

    const note = await noteService.getNoteById(req.userId, noteId);
    if (!note) {
        throw noteNotFoundError();
    }
    return res.status(StatusCodes.OK).json({
        data: note,
        success: true,
        message: "Note fetched successfully",
        err: {},
    });
}

export async function updateNote(req, res) {
    const noteId = parseNoteId(req.params.noteId);
    if (!noteId) {
        throw new AppError(
            "ValidationError",
            "A valid note ID is required",
            "Note ID must be a positive integer",
            StatusCodes.BAD_REQUEST,
            "INVALID_NOTE_ID",
        );
    }

    const changes = {};
    if (Object.hasOwn(req.body, "title")) {
        changes.title = req.body.title;
    }
    if (Object.hasOwn(req.body, "content")) {
        changes.content = req.body.content;
    }
    if (Object.keys(changes).length === 0) {
        throw new AppError(
            "ValidationError",
            "At least one note field is required",
            "Provide a title or content value to update",
            StatusCodes.BAD_REQUEST,
            "NOTE_FIELDS_REQUIRED",
        );
    }

    const note = await noteService.updateNote(req.userId, noteId, changes);
    if (!note) {
        throw noteNotFoundError();
    }
    return res.status(StatusCodes.OK).json({
        data: note,
        success: true,
        message: "Note updated successfully",
        err: {},
    });
}

export async function deleteNote(req, res) {
    const noteId = parseNoteId(req.params.noteId);
    if (!noteId) {
        throw new AppError(
            "ValidationError",
            "A valid note ID is required",
            "Note ID must be a positive integer",
            StatusCodes.BAD_REQUEST,
            "INVALID_NOTE_ID",
        );
    }

    const deleted = await noteService.deleteNote(req.userId, noteId);
    if (!deleted) {
        throw noteNotFoundError();
    }
    return res.status(StatusCodes.OK).json({
        data: {},
        success: true,
        message: "Note deleted successfully",
        err: {},
    });
}
