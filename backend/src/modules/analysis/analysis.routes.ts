import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/authMiddleware';
import { validateBody } from '../../middleware/validateRequest';
import {
  createAnalysisHandler,
  getAnalysisHandler
} from './analysis.controller';

const router = Router();

const createAnalysisSchema = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1)
});

router.post(
  '/',
  requireAuth,
  validateBody(createAnalysisSchema),
  createAnalysisHandler
);

router.get('/:analysisId', requireAuth, getAnalysisHandler);

export default router;

