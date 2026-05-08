import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export function publicUser(user: { id: string; name: string; email: string; role: string; avatarUrl?: string | null; privacyJson?: unknown; settingsJson?: unknown; createdAt?: Date }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl ?? null,
    privacy: user.privacyJson ?? {},
    settings: user.settingsJson ?? {},
    createdAt: user.createdAt
  };
}

export function signToken(user: { id: string; email: string; role: string }) {
  return jwt.sign({ sub: user.id, email: user.email, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as any });
}

export async function registerUser(input: { name: string; email: string; password: string }) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError(409, 'Email is already registered');

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      privacyJson: {
        shareBodyWeight: false,
        shareWorkoutHistory: false,
        sharePersonalRecords: true,
        shareNotes: false,
        shareProgressPhotos: false
      },
      settingsJson: {
        restTimerSound: true,
        vibration: true,
        defaultRestSec: 90,
        units: 'metric'
      }
    }
  });

  return { user: publicUser(user), token: signToken(user) };
}

export async function loginUser(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) throw new AppError(401, 'Invalid email or password');

  const ok = await bcrypt.compare(input.password, user.passwordHash);
  if (!ok) throw new AppError(401, 'Invalid email or password');

  return { user: publicUser(user), token: signToken(user) };
}
