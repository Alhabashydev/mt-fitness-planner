import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { idParam } from '../validators/common.js';
import { finishWorkoutSessionSchema, startWorkoutSessionSchema, updateWorkoutSessionSchema } from '../validators/workout.js';
import { calculateTotalVolume, getOwnedPlan } from '../services/workout.service.js';
import { forbidden, notFound } from '../utils/errors.js';

const sessionInclude = {
  exercises: {
    orderBy: { order: 'asc' as const },
    include: {
      exercise: true,
      sets: { orderBy: { setNumber: 'asc' as const } }
    }
  },
  plan: true
};

async function getOwnedSession(userId: string, sessionId: string) {
  const session = await prisma.workoutSession.findUnique({ where: { id: sessionId }, include: sessionInclude });
  if (!session) throw notFound('Workout session not found');
  if (session.userId !== userId) throw forbidden();
  return session;
}

export async function startSession(req: Request, res: Response) {
  const input = startWorkoutSessionSchema.parse(req.body);
  if (input.planId) await getOwnedPlan(req.user!.id, input.planId);

  const session = await prisma.workoutSession.create({
    data: {
      userId: req.user!.id,
      planId: input.planId,
      dayId: input.dayId,
      exercises: {
        create: input.exercises.map((exercise) => ({
          exerciseId: exercise.exerciseId,
          order: exercise.order,
          notes: exercise.notes,
          sets: { create: exercise.sets }
        }))
      }
    },
    include: sessionInclude
  });
  res.status(201).json({ session });
}

export async function updateSession(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await getOwnedSession(req.user!.id, id);
  const input = updateWorkoutSessionSchema.parse(req.body);
  const totalVolume = input.exercises ? calculateTotalVolume(input.exercises) : undefined;

  const session = await prisma.workoutSession.update({
    where: { id },
    data: {
      notes: input.notes,
      difficultyRating: input.difficultyRating,
      totalVolume,
      exercises: input.exercises ? {
        deleteMany: {},
        create: input.exercises.map((exercise) => ({
          exerciseId: exercise.exerciseId,
          order: exercise.order,
          notes: exercise.notes,
          sets: { create: exercise.sets }
        }))
      } : undefined
    },
    include: sessionInclude
  });
  res.json({ session });
}

export async function finishSession(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await getOwnedSession(req.user!.id, id);
  const input = finishWorkoutSessionSchema.parse(req.body);
  const totalVolume = input.exercises ? calculateTotalVolume(input.exercises) : undefined;

  const session = await prisma.workoutSession.update({
    where: { id },
    data: {
      status: 'FINISHED',
      finishedAt: new Date(),
      durationMin: input.durationMin,
      notes: input.notes,
      difficultyRating: input.difficultyRating,
      totalVolume,
      exercises: input.exercises ? {
        deleteMany: {},
        create: input.exercises.map((exercise) => ({
          exerciseId: exercise.exerciseId,
          order: exercise.order,
          notes: exercise.notes,
          sets: { create: exercise.sets }
        }))
      } : undefined
    },
    include: sessionInclude
  });

  const bestSets = session.exercises.flatMap((exercise) => exercise.sets.map((set) => ({ exerciseId: exercise.exerciseId, value: set.weightKg, reps: set.reps, completed: set.completed })));
  for (const set of bestSets.filter((set) => set.completed && set.value > 0)) {
    const current = await prisma.personalRecord.findFirst({
      where: { userId: req.user!.id, exerciseId: set.exerciseId, type: 'MAX_WEIGHT' },
      orderBy: { value: 'desc' }
    });
    if (!current || set.value > current.value) {
      await prisma.personalRecord.create({
        data: { userId: req.user!.id, exerciseId: set.exerciseId, type: 'MAX_WEIGHT', value: set.value, unit: 'kg', sourceSessionId: session.id }
      });
    }
  }

  res.json({ session });
}

export async function workoutHistory(req: Request, res: Response) {
  const sessions = await prisma.workoutSession.findMany({
    where: { userId: req.user!.id, status: 'FINISHED' },
    orderBy: { startedAt: 'desc' },
    include: sessionInclude,
    take: 50
  });
  res.json({ sessions });
}
