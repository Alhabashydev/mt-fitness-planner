import { Router } from 'express';
import { deleteWorkoutExercise, updateWorkoutExercise } from '../controllers/workout-plans.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const workoutExercisesRoutes = Router();
workoutExercisesRoutes.use(requireAuth);
workoutExercisesRoutes.put('/:id', updateWorkoutExercise);
workoutExercisesRoutes.delete('/:id', deleteWorkoutExercise);
