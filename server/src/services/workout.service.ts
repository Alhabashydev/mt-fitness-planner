import { nanoid } from 'nanoid';
import { prisma } from '../config/prisma.js';
import { AppError, forbidden, notFound } from '../utils/errors.js';
import type { Difficulty, Goal, Prisma } from '@prisma/client';

export const planInclude = {
  days: {
    orderBy: { order: 'asc' as const },
    include: {
      exercises: {
        orderBy: { order: 'asc' as const },
        include: { exercise: true }
      }
    }
  }
};

export async function getOwnedPlan(userId: string, planId: string) {
  const plan = await prisma.workoutPlan.findUnique({ where: { id: planId }, include: planInclude });
  if (!plan) throw notFound('Workout plan not found');
  if (plan.userId !== userId) throw forbidden();
  return plan;
}

export async function getOwnedDay(userId: string, dayId: string) {
  const day = await prisma.workoutDay.findUnique({ where: { id: dayId }, include: { plan: true, exercises: true } });
  if (!day) throw notFound('Workout day not found');
  if (day.plan.userId !== userId) throw forbidden();
  return day;
}

export async function getOwnedWorkoutExercise(userId: string, workoutExerciseId: string) {
  const item = await prisma.workoutExercise.findUnique({ where: { id: workoutExerciseId }, include: { day: { include: { plan: true } } } });
  if (!item) throw notFound('Workout exercise not found');
  if (item.day.plan.userId !== userId) throw forbidden();
  return item;
}

export async function createPlanFromTemplate(userId: string, templateId: string) {
  const template = await prisma.workoutTemplate.findUnique({
    where: { id: templateId },
    include: {
      days: {
        orderBy: { order: 'asc' },
        include: { exercises: { orderBy: { order: 'asc' }, include: { exercise: true } } }
      }
    }
  });
  if (!template) throw notFound('Template not found');

  return prisma.workoutPlan.create({
    data: {
      userId,
      name: template.name,
      goal: template.goal,
      difficulty: template.difficulty,
      description: template.description,
      source: 'TEMPLATE',
      days: {
        create: template.days.map((day) => ({
          name: day.name,
          order: day.order,
          exercises: {
            create: day.exercises.map((item) => ({
              exerciseId: item.exerciseId,
              order: item.order,
              targetSets: item.targetSets,
              targetReps: item.targetReps,
              targetRestSec: item.targetRestSec,
              notes: item.notes
            }))
          }
        }))
      }
    },
    include: planInclude
  });
}

export async function duplicatePlan(userId: string, planId: string) {
  const plan = await getOwnedPlan(userId, planId);
  return prisma.workoutPlan.create({
    data: {
      userId,
      name: `${plan.name} Copy`,
      goal: plan.goal,
      difficulty: plan.difficulty,
      description: plan.description,
      source: plan.source,
      publicNotes: plan.publicNotes,
      days: {
        create: plan.days.map((day) => ({
          name: day.name,
          order: day.order,
          notes: day.notes,
          exercises: {
            create: day.exercises.map((item) => ({
              exerciseId: item.exerciseId,
              order: item.order,
              targetSets: item.targetSets,
              targetReps: item.targetReps,
              targetWeightKg: item.targetWeightKg,
              targetRestSec: item.targetRestSec,
              notes: item.notes
            }))
          }
        }))
      }
    },
    include: planInclude
  });
}

export function serializeWorkoutPlan(plan: any) {
  return {
    version: 1,
    type: 'MT_FITNESS_WORKOUT_PLAN',
    exportedAt: new Date().toISOString(),
    plan: {
      name: plan.name,
      goal: plan.goal,
      difficulty: plan.difficulty,
      description: plan.description,
      publicNotes: plan.publicNotes,
      days: plan.days.map((day: any) => ({
        name: day.name,
        order: day.order,
        notes: day.notes,
        exercises: day.exercises.map((item: any) => ({
          exerciseName: item.exercise.name,
          exerciseId: item.exercise.id,
          order: item.order,
          targetSets: item.targetSets,
          targetReps: item.targetReps,
          targetRestSec: item.targetRestSec,
          publicNotes: item.notes
        }))
      }))
    }
  };
}

export async function createExportCode(userId: string, planId: string) {
  const plan = await getOwnedPlan(userId, planId);
  const payload = serializeWorkoutPlan(plan) as Prisma.InputJsonValue;
  const code = `MT-${nanoid(10).toUpperCase()}`;
  const record = await prisma.importExportCode.create({
    data: { userId, planId, code, payloadJson: payload }
  });
  return { code: record.code, payload };
}

export async function importPlanFromPayload(userId: string, payload: any, renameTo?: string) {
  if (!payload || payload.type !== 'MT_FITNESS_WORKOUT_PLAN' || !payload.plan?.days) {
    throw new AppError(400, 'Invalid workout import payload');
  }

  const exerciseNames = payload.plan.days.flatMap((day: any) => day.exercises.map((item: any) => item.exerciseName));
  const exercises = await prisma.exercise.findMany({ where: { name: { in: exerciseNames } } });
  const exerciseByName = new Map(exercises.map((exercise) => [exercise.name, exercise]));

  return prisma.workoutPlan.create({
    data: {
      userId,
      name: renameTo ?? `${payload.plan.name} Imported`,
      goal: payload.plan.goal as Goal,
      difficulty: payload.plan.difficulty as Difficulty,
      description: payload.plan.description,
      publicNotes: payload.plan.publicNotes,
      source: 'IMPORTED',
      days: {
        create: payload.plan.days.map((day: any, dayIndex: number) => ({
          name: day.name,
          order: typeof day.order === 'number' ? day.order : dayIndex,
          notes: day.notes,
          exercises: {
            create: day.exercises.map((item: any, index: number) => {
              const exercise = exerciseByName.get(item.exerciseName);
              if (!exercise) throw new AppError(400, `Missing exercise in library: ${item.exerciseName}`);
              return {
                exerciseId: exercise.id,
                order: typeof item.order === 'number' ? item.order : index,
                targetSets: Number(item.targetSets ?? 3),
                targetReps: String(item.targetReps ?? '8-12'),
                targetRestSec: Number(item.targetRestSec ?? 90),
                notes: item.publicNotes
              };
            })
          }
        }))
      }
    },
    include: planInclude
  });
}

export function calculateTotalVolume(exercises: Array<{ sets: Array<{ completed: boolean; reps: number; weightKg: number }> }>) {
  return exercises.reduce((total, exercise) => total + exercise.sets.reduce((sum, set) => {
    return sum + (set.completed ? set.reps * set.weightKg : 0);
  }, 0), 0);
}
