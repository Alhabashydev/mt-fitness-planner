import { Router } from 'express';
import { finishSession, startSession, updateSession, workoutHistory } from '../controllers/workout-sessions.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const workoutSessionsRoutes = Router();
workoutSessionsRoutes.use(requireAuth);
workoutSessionsRoutes.post('/start', startSession);
workoutSessionsRoutes.put('/:id', updateSession);
workoutSessionsRoutes.post('/:id/finish', finishSession);
workoutSessionsRoutes.get('/history/list', workoutHistory);
workoutSessionsRoutes.get('/', workoutHistory);
