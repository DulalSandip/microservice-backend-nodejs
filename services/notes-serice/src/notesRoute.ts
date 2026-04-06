import { authenticateToken, validateRequest } from "@shared/middleware";
import { Router } from "express";

import * as notesController from "./notesController";
import { createNoteSchema } from "./validation";

const router = Router();

// All routes require authentication

router.use(authenticateToken);

//Notes CRUD Operations
router.post("/", validateRequest(createNoteSchema), notesController.createNote);
router.get("/:noteId", notesController.getNoteById);

export default router;
