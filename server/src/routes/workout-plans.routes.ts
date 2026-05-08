import { Router } from 'express';
import { addExerciseToDay, createDay, createPlan, deleteDay, deletePlan, deleteWorkoutExercise, duplicateOwnedPlan, getPlan, listPlans, updateDay, updatePlan, updateWorkoutExercise } from '../controllers/workout-plans.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const workoutPlansRoutes = Router();
workoutPlansRoutes.use(requireAuth);
workoutPlansRoutes.get('/', listPlans);
workoutPlansRoutes.post('/', createPlan);
workoutPlansRoutes.get('/:id', getPlan);
workoutPlansRoutes.put('/:id', updatePlan);
workoutPlansRoutes.delete('/:id', deletePlan);
workoutPlansRoutes.post('/:id/duplicate', duplicateOwnedPlan);
workoutPlansRoutes.post('/:id/days', createDay);
workoutPlansRoutes.put('/days/:id', updateDay);
workoutPlansRoutes.delete('/days/:id', deleteDay);
workoutPlansRoutes.post('/days/:id/exercises', addExerciseToDay);
workoutPlansRoutes.put('/exercises/:id', updateWorkoutExercise);
workoutPlansRoutes.delete('/exercises/:id', deleteWorkoutExercise);
