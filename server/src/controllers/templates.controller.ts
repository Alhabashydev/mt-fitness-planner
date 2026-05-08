import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { idParam, paginationQuery } from '../validators/common.js';
import { createPlanFromTemplate } from '../services/workout.service.js';

const includeTemplate = {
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

export async function listTemplates(req: Request, res: Response) {
  const query = paginationQuery.parse(req.query);
  const where: any = { isPublic: true };
  if (query.q) where.OR = [{ name: { contains: query.q, mode: 'insensitive' } }, { description: { contains: query.q, mode: 'insensitive' } }];
  if (query.goal) where.goal = query.goal;
  if (query.difficulty) where.difficulty = query.difficulty;
  if (query.equipment) where.equipmentNeeded = { has: query.equipment };

  const templates = await prisma.workoutTemplate.findMany({ where, orderBy: [{ difficulty: 'asc' }, { name: 'asc' }], include: includeTemplate });
  res.json({ templates });
}

export async function getTemplate(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const template = await prisma.workoutTemplate.findUniqueOrThrow({ where: { id }, include: includeTemplate });
  res.json({ template });
}

export async function useTemplate(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const plan = await createPlanFromTemplate(req.user!.id, id);
  res.status(201).json({ plan });
}
