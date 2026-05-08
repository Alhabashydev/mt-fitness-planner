import { Router } from 'express';
import { addExerciseToDay, deleteDay, updateDay } from '../controllers/workout-plans.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const workoutDaysRoutes = Router();
workoutDaysRoutes.use(requireAuth);
workoutDaysRoutes.put('/:id', updateDay);
workoutDaysRoutes.delete('/:id', deleteDay);
workoutDaysRoutes.post('/:id/exercises', addExerciseToDay);
