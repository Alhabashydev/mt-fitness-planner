import { Router } from 'express';
import { favoriteExercise, getExercise, listExercises, unfavoriteExercise } from '../controllers/exercises.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const exercisesRoutes = Router();
exercisesRoutes.use(requireAuth);
exercisesRoutes.get('/', listExercises);
exercisesRoutes.get('/:id', getExercise);
exercisesRoutes.post('/:id/favorite', favoriteExercise);
exercisesRoutes.delete('/:id/favorite', unfavoriteExercise);
