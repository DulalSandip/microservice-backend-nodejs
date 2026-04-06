import { Request, Response } from "express";
import { asyncHandler } from "@shared/middleware";
import { NotesService } from "./notesService";
import { createErrorResponse, createSuccessResponse } from "@shared/utils";

const notesService = new NotesService();

export const createNote = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json(createErrorResponse("Unauthorized"));
  }

  const note = await notesService.createNote(userId, req.body);
  return res
    .status(201)
    .json(createSuccessResponse(note, "Note created successfully"));
});

export const getNoteById = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  const { noteId } = req.params as { noteId: string };

  if (!userId) {
    return res.status(401).json(createErrorResponse("Unauthorized"));
  }

  const note = await notesService.getNoteById(noteId, userId);

  return res
    .status(200)
    .json(createSuccessResponse(note, "Note retrieved successfully"));
});
