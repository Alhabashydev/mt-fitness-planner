import { z } from 'zod';

export const goalSchema = z.enum(['MUSCLE_GAIN', 'FAT_LOSS', 'STRENGTH', 'GENERAL_FITNESS', 'MAINTENANCE']);
export const difficultySchema = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);

export const paginationQuery = z.object({
  q: z.string().optional(),
  goal: goalSchema.optional(),
  difficulty: difficultySchema.optional(),
  equipment: z.string().optional(),
  category: z.string().optional(),
  muscle: z.string().optional()
});

export const idParam = z.object({ id: z.string().min(1) });
