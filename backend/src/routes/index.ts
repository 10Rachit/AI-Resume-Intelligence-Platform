import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import resumeRoutes from '../modules/resume/resume.routes';
import jobRoutes from '../modules/job/job.routes';
import analysisRoutes from '../modules/analysis/analysis.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/resumes', resumeRoutes);
router.use('/jobs', jobRoutes);
router.use('/analysis', analysisRoutes);

export default router;

