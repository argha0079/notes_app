import { z } from "zod";

const username = z
    .string()
    .min(3)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores");

export const signupSchema = z.object({
    username,
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(8),
});

const trimmedNoteTitle = z.string().trim().max(255, "Title must be 255 characters or fewer");

export const createNoteSchema = z.object({
    title: trimmedNoteTitle.min(1, "A title is required"),
    content: z.string().default(""),
});

export const updateNoteSchema = z.object({
    title: trimmedNoteTitle.optional(),
    content: z.string().optional(),
});
