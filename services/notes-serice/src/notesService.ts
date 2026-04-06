import { CreateNoteRequest, Note } from "@shared/types";
import { createServiceError, sanitizeInput } from "@shared/utils";
import prisma from "./database";

export class NotesService {
  constructor() {}

  async createNote(userId: string, noteData: CreateNoteRequest): Promise<Note> {
    const sanitizedTitle = sanitizeInput(noteData.title);
    const sanitizedContent = sanitizeInput(noteData.content);

    // create a note
    const note = await prisma.note.create({
      data: {
        userId,
        title: sanitizedTitle,
        content: sanitizedContent,
      },

      include: {
        noteTags: true,
      },
    });

    return note;
  }

  async getNoteById(noteId: string, userId: string): Promise<Note> {
    const note = await prisma.note.findFirst({
      where: {
        id: noteId,
        userId,
        isDeleted: false,
      },
      include: {
        noteTags: true,
      },
    });

    if (!note) {
      throw createServiceError("Note not found", 404);
    }

    return note;
  }
}
