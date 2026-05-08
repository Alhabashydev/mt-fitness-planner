import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/error.js';
import { authRoutes } from './routes/auth.routes.js';
import { usersRoutes } from './routes/users.routes.js';
import { exercisesRoutes } from './routes/exercises.routes.js';
import { templatesRoutes } from './routes/templates.routes.js';
import { workoutPlansRoutes } from './routes/workout-plans.routes.js';
import { workoutDaysRoutes } from './routes/workout-days.routes.js';
import { workoutExercisesRoutes } from './routes/workout-exercises.routes.js';
import { workoutSessionsRoutes } from './routes/workout-sessions.routes.js';
import { measurementsRoutes, weightRoutes } from './routes/body.routes.js';
import { personalRecordsRoutes } from './routes/personal-records.routes.js';
import { exportRoutes, importRoutes } from './routes/import-export.routes.js';
import { groupsRoutes } from './routes/groups.routes.js';

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => res.json({ ok: true, name: 'MT Fitness Planner API' }));
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/exercises', exercisesRoutes);
app.use('/api/templates', templatesRoutes);
app.use('/api/workout-plans', workoutPlansRoutes);
app.use('/api/workout-days', workoutDaysRoutes);
app.use('/api/workout-exercises', workoutExercisesRoutes);
app.use('/api/workout-sessions', workoutSessionsRoutes);
app.use('/api/workout-history', workoutSessionsRoutes);
app.use('/api/weight', weightRoutes);
app.use('/api/measurements', measurementsRoutes);
app.use('/api/personal-records', personalRecordsRoutes);
app.use('/api/import', importRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/groups', groupsRoutes);

app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);
