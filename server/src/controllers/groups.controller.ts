import type { Request, Response } from 'express';
import { nanoid } from 'nanoid';
import { prisma } from '../config/prisma.js';
import { idParam } from '../validators/common.js';
import { createGroupSchema, inviteGroupSchema, joinGroupSchema } from '../validators/group.js';
import { forbidden, notFound } from '../utils/errors.js';

async function getMembership(userId: string, groupId: string) {
  return prisma.groupMember.findUnique({ where: { groupId_userId: { groupId, userId } } });
}

export async function listGroups(req: Request, res: Response) {
  const groups = await prisma.group.findMany({
    where: { members: { some: { userId: req.user!.id } } },
    include: { members: { include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } } }, challenges: true },
    orderBy: { updatedAt: 'desc' }
  });
  res.json({ groups });
}

export async function createGroup(req: Request, res: Response) {
  const input = createGroupSchema.parse(req.body);
  const group = await prisma.group.create({
    data: {
      ...input,
      ownerId: req.user!.id,
      members: { create: { userId: req.user!.id, role: 'OWNER' } }
    },
    include: { members: true }
  });
  res.status(201).json({ group });
}

export async function getGroup(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const membership = await getMembership(req.user!.id, id);
  if (!membership) throw forbidden();
  const group = await prisma.group.findUnique({
    where: { id },
    include: {
      members: { include: { user: { select: { id: true, name: true, email: true, avatarUrl: true, privacyJson: true } } } },
      invites: true,
      challenges: true
    }
  });
  if (!group) throw notFound('Group not found');
  res.json({ group });
}

export async function inviteToGroup(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const membership = await getMembership(req.user!.id, id);
  if (!membership || !['OWNER', 'COACH_ADMIN'].includes(membership.role)) throw forbidden('Only owners or coach admins can invite members');
  const input = inviteGroupSchema.parse(req.body);
  const invite = await prisma.groupInvite.create({
    data: {
      groupId: id,
      email: input.email,
      invitedById: req.user!.id,
      token: nanoid(16),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
    }
  });
  res.status(201).json({ invite });
}

export async function joinGroup(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const input = joinGroupSchema.parse(req.body);
  const invite = await prisma.groupInvite.findFirst({ where: { groupId: id, token: input.token, status: 'PENDING' } });
  if (!invite || invite.expiresAt < new Date()) throw notFound('Valid invite not found');
  await prisma.$transaction([
    prisma.groupMember.upsert({ where: { groupId_userId: { groupId: id, userId: req.user!.id } }, update: {}, create: { groupId: id, userId: req.user!.id, role: 'MEMBER' } }),
    prisma.groupInvite.update({ where: { id: invite.id }, data: { status: 'ACCEPTED' } })
  ]);
  res.status(201).json({ message: 'Joined group' });
}

export async function groupLeaderboard(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const membership = await getMembership(req.user!.id, id);
  if (!membership) throw forbidden();
  const members = await prisma.groupMember.findMany({ where: { groupId: id }, include: { user: true } });
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 7);
  const rows = await Promise.all(members.map(async (member) => {
    const [workouts, volume] = await Promise.all([
      prisma.workoutSession.count({ where: { userId: member.userId, status: 'FINISHED', startedAt: { gte: since } } }),
      prisma.workoutSession.aggregate({ where: { userId: member.userId, status: 'FINISHED', startedAt: { gte: since } }, _sum: { totalVolume: true } })
    ]);
    return { userId: member.userId, name: member.user.name, workouts, volume: volume._sum.totalVolume ?? 0 };
  }));
  res.json({ leaderboard: rows.sort((a, b) => b.workouts - a.workouts || b.volume - a.volume) });
}
