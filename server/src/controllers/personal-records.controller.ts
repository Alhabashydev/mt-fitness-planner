import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';

export async function listPersonalRecords(req: Request, res: Response) {
  const records = await prisma.personalRecord.findMany({
    where: { userId: req.user!.id },
    orderBy: { achievedAt: 'desc' },
    include: { exercise: true },
    take: 100
  });
  res.json({ records });
}
