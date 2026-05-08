import { z } from 'zod';

export const createGroupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().max(500).optional()
});

export const inviteGroupSchema = z.object({
  email: z.string().trim().email().toLowerCase()
});

export const joinGroupSchema = z.object({
  token: z.string().min(4)
});
