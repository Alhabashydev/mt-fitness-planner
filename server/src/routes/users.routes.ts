import { Router } from 'express';
import { getMe, updateMe } from '../controllers/users.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const usersRoutes = Router();
usersRoutes.use(requireAuth);
usersRoutes.get('/me', getMe);
usersRoutes.put('/me', updateMe);
