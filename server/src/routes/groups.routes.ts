import { Router } from 'express';
import { createGroup, getGroup, groupLeaderboard, inviteToGroup, joinGroup, listGroups } from '../controllers/groups.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const groupsRoutes = Router();
groupsRoutes.use(requireAuth);
groupsRoutes.get('/', listGroups);
groupsRoutes.post('/', createGroup);
groupsRoutes.get('/:id', getGroup);
groupsRoutes.post('/:id/invite', inviteToGroup);
groupsRoutes.post('/:id/join', joinGroup);
groupsRoutes.get('/:id/leaderboard', groupLeaderboard);
