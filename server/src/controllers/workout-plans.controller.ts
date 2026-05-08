import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { idParam } from '../validators/common.js';
import { addWorkoutExerciseSchema, createWorkoutDaySchema, createWorkoutPlanSchema, updateWorkoutDaySchema, updateWorkoutExerciseSchema, updateWorkoutPlanSchema } from '../validators/workout.js';
import { duplicatePlan, getOwnedDay, getOwnedPlan, getOwnedWorkoutExercise, planInclude } from '../services/workout.service.js';

export async function listPlans(req: Request, res: Response) {
  const plans = await prisma.workoutPlan.findMany({
    where: { userId: req.user!.id },
    orderBy: { updatedAt: 'desc' },
    include: { days: { include: { exercises: true }, orderBy: { order: 'asc' } } }
  });
  res.json({ plans });
}

export async function createPlan(req: Request, res: Response) {
  const input = createWorkoutPlanSchema.parse(req.body);
  const plan = await prisma.workoutPlan.create({ data: { ...input, userId: req.user!.id }, include: planInclude });
  res.status(201).json({ plan });
}

export async function getPlan(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const plan = await getOwnedPlan(req.user!.id, id);
  res.json({ plan });
}

export async function updatePlan(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await getOwnedPlan(req.user!.id, id);
  const input = updateWorkoutPlanSchema.parse(req.body);
  const plan = await prisma.workoutPlan.update({ where: { id }, data: input, include: planInclude });
  res.json({ plan });
}

export async function deletePlan(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await getOwnedPlan(req.user!.id, id);
  await prisma.workoutPlan.delete({ where: { id } });
  res.status(204).send();
}

export async function duplicateOwnedPlan(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const plan = await duplicatePlan(req.user!.id, id);
  res.status(201).json({ plan });
}

export async function createDay(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const plan = await getOwnedPlan(req.user!.id, id);
  const input = createWorkoutDaySchema.parse(req.body);
  const day = await prisma.workoutDay.create({
    data: {
      planId: plan.id,
      name: input.name,
      notes: input.notes,
      order: input.order ?? plan.days.length
    }
  });
  res.status(201).json({ day });
}

export async function updateDay(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await getOwnedDay(req.user!.id, id);
  const input = updateWorkoutDaySchema.parse(req.body);
  const day = await prisma.workoutDay.update({ where: { id }, data: input });
  res.json({ day });
}

export async function deleteDay(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await getOwnedDay(req.user!.id, id);
  await prisma.workoutDay.delete({ where: { id } });
  res.status(204).send();
}

export async function addExerciseToDay(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const day = await getOwnedDay(req.user!.id, id);
  const input = addWorkoutExerciseSchema.parse(req.body);
  const item = await prisma.workoutExercise.create({
    data: {
      dayId: day.id,
      exerciseId: input.exerciseId,
      order: input.order ?? day.exercises.length,
      targetSets: input.targetSets,
      targetReps: input.targetReps,
      targetWeightKg: input.targetWeightKg,
      targetRestSec: input.targetRestSec,
      notes: input.notes
    },
    include: { exercise: true }
  });
  res.status(201).json({ workoutExercise: item });
}

export async function updateWorkoutExercise(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await getOwnedWorkoutExercise(req.user!.id, id);
  const input = updateWorkoutExerciseSchema.parse(req.body);
  const item = await prisma.workoutExercise.update({ where: { id }, data: input, include: { exercise: true } });
  res.json({ workoutExercise: item });
}

export async function deleteWorkoutExercise(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await getOwnedWorkoutExercise(req.user!.id, id);
  await prisma.workoutExercise.delete({ where: { id } });
  res.status(204).send();
}
