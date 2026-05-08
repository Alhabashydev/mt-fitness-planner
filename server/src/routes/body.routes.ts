import { Router } from 'express';
import { createMeasurement, createWeight, deleteMeasurement, deleteWeight, listMeasurements, listWeight, updateMeasurement, updateWeight } from '../controllers/body.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const weightRoutes = Router();
weightRoutes.use(requireAuth);
weightRoutes.get('/', listWeight);
weightRoutes.post('/', createWeight);
weightRoutes.put('/:id', updateWeight);
weightRoutes.delete('/:id', deleteWeight);

export const measurementsRoutes = Router();
measurementsRoutes.use(requireAuth);
measurementsRoutes.get('/', listMeasurements);
measurementsRoutes.post('/', createMeasurement);
measurementsRoutes.put('/:id', updateMeasurement);
measurementsRoutes.delete('/:id', deleteMeasurement);
