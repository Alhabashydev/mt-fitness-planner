import { z } from 'zod';
import { difficultySchema, goalSchema } from './common.js';

export const createWorkoutPlanSchema = z.object({
  name: z.string().trim().min(2).max(120),
  goal: goalSchema,
  difficulty: difficultySchema,
  description: z.string().max(1000).optional(),
  publicNotes: z.string().max(1000).optional()
});

export const updateWorkoutPlanSchema = createWorkoutPlanSchema.partial().extend({
  isTemplateShared: z.boolean().optional()
});

export const createWorkoutDaySchema = z.object({
  name: z.string().trim().min(1).max(80),
  order: z.number().int().min(0).optional(),
  notes: z.string().max(500).optional()
});

export const updateWorkoutDaySchema = createWorkoutDaySchema.partial();

export const addWorkoutExerciseSchema = z.object({
  exerciseId: z.string().min(1),
  order: z.number().int().min(0).optional(),
  targetSets: z.number().int().min(1).max(20).default(3),
  targetReps: z.string().min(1).max(40).default('8-12'),
  targetWeightKg: z.number().min(0).optional(),
  targetRestSec: z.number().int().min(0).max(600).default(90),
  notes: z.string().max(500).optional()
});

export const updateWorkoutExerciseSchema = addWorkoutExerciseSchema.partial();

const sessionSetSchema = z.object({
  setNumber: z.number().int().min(1),
  reps: z.number().int().min(0).max(1000),
  weightKg: z.number().min(0).max(1000).default(0),
  restSec: z.number().int().min(0).max(600).default(90),
  completed: z.boolean().default(false)
});

export const startWorkoutSessionSchema = z.object({
  planId: z.string().optional(),
  dayId: z.string().optional(),
  exercises: z.array(z.object({
    exerciseId: z.string().min(1),
    order: z.number().int().min(0),
    notes: z.string().optional(),
    sets: z.array(sessionSetSchema).min(1)
  })).min(1)
});

export const updateWorkoutSessionSchema = z.object({
  notes: z.string().max(1000).optional(),
  difficultyRating: z.number().int().min(1).max(10).optional(),
  exercises: z.array(z.object({
    id: z.string().optional(),
    exerciseId: z.string().min(1),
    order: z.number().int().min(0),
    notes: z.string().optional(),
    sets: z.array(sessionSetSchema).min(1)
  })).optional()
});

export const finishWorkoutSessionSchema = updateWorkoutSessionSchema.extend({
  durationMin: z.number().int().min(0).max(1440).optional()
});

export const importWorkoutSchema = z.object({
  payload: z.any().optional(),
  code: z.string().min(4).optional(),
  renameTo: z.string().trim().min(2).max(120).optional()
});
