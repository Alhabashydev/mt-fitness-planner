import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { loginSchema, registerSchema } from '../validators/auth.js';
import { loginUser, publicUser, registerUser } from '../services/auth.service.js';

export async function register(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);
  const result = await registerUser(input);
  res.status(201).json(result);
}

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const result = await loginUser(input);
  res.json(result);
}

export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
  res.json({ user: publicUser(user) });
}
