import { Router } from 'express';
import { listPersonalRecords } from '../controllers/personal-records.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const personalRecordsRoutes = Router();
personalRecordsRoutes.use(requireAuth);
personalRecordsRoutes.get('/', listPersonalRecords);
