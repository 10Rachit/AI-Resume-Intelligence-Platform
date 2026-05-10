import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/authMiddleware';
import { validateBody } from '../../middleware/validateRequest';
import { createJobHandler, getJobHandler } from './job.controller';

const router = Router();

const createJobSchema = z.object({
  title: z.string().min(1).max(200),
  company: z.string().min(1).max(200),
  description: z.string().min(50)
});

router.post('/', requireAuth, validateBody(createJobSchema), createJobHandler);
router.get('/:jobId', requireAuth, getJobHandler);

export default router;

