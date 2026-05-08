import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { idParam } from '../validators/common.js';
import { measurementEntrySchema, updateMeasurementEntrySchema, updateWeightEntrySchema, weightEntrySchema } from '../validators/body.js';
import { forbidden, notFound } from '../utils/errors.js';

async function assertWeightOwner(userId: string, id: string) {
  const entry = await prisma.weightEntry.findUnique({ where: { id } });
  if (!entry) throw notFound('Weight entry not found');
  if (entry.userId !== userId) throw forbidden();
}

async function assertMeasurementOwner(userId: string, id: string) {
  const entry = await prisma.measurementEntry.findUnique({ where: { id } });
  if (!entry) throw notFound('Measurement entry not found');
  if (entry.userId !== userId) throw forbidden();
}

export async function listWeight(req: Request, res: Response) {
  const entries = await prisma.weightEntry.findMany({ where: { userId: req.user!.id }, orderBy: { date: 'asc' } });
  res.json({ entries });
}

export async function createWeight(req: Request, res: Response) {
  const input = weightEntrySchema.parse(req.body);
  const entry = await prisma.weightEntry.create({ data: { ...input, userId: req.user!.id } });
  res.status(201).json({ entry });
}

export async function updateWeight(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await assertWeightOwner(req.user!.id, id);
  const input = updateWeightEntrySchema.parse(req.body);
  const entry = await prisma.weightEntry.update({ where: { id }, data: input });
  res.json({ entry });
}

export async function deleteWeight(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await assertWeightOwner(req.user!.id, id);
  await prisma.weightEntry.delete({ where: { id } });
  res.status(204).send();
}

export async function listMeasurements(req: Request, res: Response) {
  const entries = await prisma.measurementEntry.findMany({ where: { userId: req.user!.id }, orderBy: { date: 'asc' } });
  res.json({ entries });
}

export async function createMeasurement(req: Request, res: Response) {
  const input = measurementEntrySchema.parse(req.body);
  const entry = await prisma.measurementEntry.create({ data: { ...input, userId: req.user!.id } });
  res.status(201).json({ entry });
}

export async function updateMeasurement(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await assertMeasurementOwner(req.user!.id, id);
  const input = updateMeasurementEntrySchema.parse(req.body);
  const entry = await prisma.measurementEntry.update({ where: { id }, data: input });
  res.json({ entry });
}

export async function deleteMeasurement(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  await assertMeasurementOwner(req.user!.id, id);
  await prisma.measurementEntry.delete({ where: { id } });
  res.status(204).send();
}
