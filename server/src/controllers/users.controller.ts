import type { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { publicUser } from '../services/auth.service.js';

const updateMeSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  avatarUrl: z.string().url().optional().or(z.literal('')),
  privacy: z.record(z.any()).optional(),
  settings: z.record(z.any()).optional()
});

export async function getMe(req: Request, res: Response) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
  res.json({ user: publicUser(user) });
}

export async function updateMe(req: Request, res: Response) {
  const input = updateMeSchema.parse(req.body);
  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data: {
      name: input.name,
      avatarUrl: input.avatarUrl === '' ? null : input.avatarUrl,
      privacyJson: input.privacy,
      settingsJson: input.settings
    }
  });
  res.json({ user: publicUser(user) });
}
