import { Router } from 'express';
import { z } from 'zod';
import { registerHandler, loginHandler } from './auth.controller';
import { validateBody } from '../../middleware/validateRequest';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  name: z.string().min(1).max(100)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100)
});

router.post('/register', validateBody(registerSchema), registerHandler);
router.post('/login', validateBody(loginSchema), loginHandler);

export default router;

