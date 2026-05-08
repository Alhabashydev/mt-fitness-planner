import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { idParam, paginationQuery } from '../validators/common.js';

export async function listExercises(req: Request, res: Response) {
  const query = paginationQuery.parse(req.query);
  const where: any = {};
  if (query.q) where.OR = [{ name: { contains: query.q, mode: 'insensitive' } }, { description: { contains: query.q, mode: 'insensitive' } }];
  if (query.category) where.category = { equals: query.category, mode: 'insensitive' };
  if (query.difficulty) where.difficulty = query.difficulty;
  if (query.equipment) where.equipment = { has: query.equipment };
  if (query.muscle) where.muscleGroups = { has: query.muscle };

  const exercises = await prisma.exercise.findMany({ where, orderBy: [{ category: 'asc' }, { name: 'asc' }] });
  const favorites = req.user ? await prisma.exerciseFavorite.findMany({ where: { userId: req.user.id }, select: { exerciseId: true } }) : [];
  const favoriteSet = new Set(favorites.map((favorite) => favorite.exerciseId));
  res.json({ exercises: exercises.map((exercise) => ({ ...exercise, isFavorite: favoriteSet.has(exercise.id) })) });
}

export async function getExercise(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const exercise = await prisma.exercise.findUniqueOrThrow({ where: { id } });
  res.json({ exercise });
}

export async function favoriteExercise(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await prisma.exerciseFavorite.upsert({
    where: { userId_exerciseId: { userId: req.user!.id, exerciseId: id } },
    update: {},
    create: { userId: req.user!.id, exerciseId: id }
  });
  res.status(201).json({ message: 'Exercise saved to favorites' });
}

export async function unfavoriteExercise(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await prisma.exerciseFavorite.deleteMany({ where: { userId: req.user!.id, exerciseId: id } });
  res.status(204).send();
}
