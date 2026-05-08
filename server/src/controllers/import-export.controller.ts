import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { idParam } from '../validators/common.js';
import { importWorkoutSchema } from '../validators/workout.js';
import { createExportCode, getOwnedPlan, importPlanFromPayload, serializeWorkoutPlan } from '../services/workout.service.js';
import { AppError } from '../utils/errors.js';

export async function exportWorkoutCode(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const result = await createExportCode(req.user!.id, id);
  res.json(result);
}

export async function exportWorkoutJson(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const plan = await getOwnedPlan(req.user!.id, id);
  res.json(serializeWorkoutPlan(plan));
}

export async function importWorkoutJson(req: Request, res: Response) {
  const input = importWorkoutSchema.parse(req.body);
  if (!input.payload) throw new AppError(400, 'Missing import payload');
  const plan = await importPlanFromPayload(req.user!.id, input.payload, input.renameTo);
  res.status(201).json({ plan });
}

export async function importWorkoutCode(req: Request, res: Response) {
  const input = importWorkoutSchema.parse(req.body);
  if (!input.code) throw new AppError(400, 'Missing import code');
  const record = await prisma.importExportCode.findUnique({ where: { code: input.code } });
  if (!record) throw new AppError(404, 'Import code not found');
  const plan = await importPlanFromPayload(req.user!.id, record.payloadJson, input.renameTo);
  res.status(201).json({ plan });
}
