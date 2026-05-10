import { NextFunction, Response } from 'express';
import { created, ok } from '../../utils/apiResponse';
import { AuthenticatedRequest } from '../../middleware/authMiddleware';
import { createAnalysis, getAnalysis } from './analysis.service';

export async function createAnalysisHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.userId) {
      throw new Error('Missing userId on request');
    }
    const { resumeId, jobId } = req.body as { resumeId: string; jobId: string };
    const analysis = await createAnalysis(req.userId, resumeId, jobId);
    return created(res, analysis);
  } catch (err) {
    return next(err);
  }
}

export async function getAnalysisHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.userId) {
      throw new Error('Missing userId on request');
    }
    const { analysisId } = req.params;
    const analysis = await getAnalysis(req.userId, analysisId);
    return ok(res, analysis);
  } catch (err) {
    return next(err);
  }
}

