import { Router } from 'express';
import { exportWorkoutCode, exportWorkoutJson, importWorkoutCode, importWorkoutJson } from '../controllers/import-export.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const importRoutes = Router();
importRoutes.use(requireAuth);
importRoutes.post('/workout-code', importWorkoutCode);
importRoutes.post('/workout-json', importWorkoutJson);

export const exportRoutes = Router();
exportRoutes.use(requireAuth);
exportRoutes.get('/workout/:id/code', exportWorkoutCode);
exportRoutes.get('/workout/:id/json', exportWorkoutJson);
