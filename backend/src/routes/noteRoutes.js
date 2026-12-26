import { Router } from "express";
import { requireAuth } from "../middlewares/authMiddleware.js";
import {
    createNote,
    getAllNotes,
    getNoteById,
    updateNote,
    deleteNote,
} from "../controllers/noteController.js";
import { validate } from "../middlewares/zodValidator.js";
import { createNoteSchema, updateNoteSchema } from "../utils/zodSchema.js";
const noteRouter = Router();

noteRouter.use(requireAuth);
noteRouter.post("/", validate(createNoteSchema), createNote);
noteRouter.get("/", getAllNotes);
noteRouter.get("/:noteId", getNoteById);
noteRouter.patch("/:noteId", validate(updateNoteSchema), updateNote);
noteRouter.delete("/:noteId", deleteNote);
export default noteRouter;
