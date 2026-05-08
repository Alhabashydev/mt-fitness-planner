import { Router } from 'express';
import { getTemplate, listTemplates, useTemplate } from '../controllers/templates.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const templatesRoutes = Router();
templatesRoutes.use(requireAuth);
templatesRoutes.get('/', listTemplates);
templatesRoutes.get('/:id', getTemplate);
templatesRoutes.post('/:id/use', useTemplate);
