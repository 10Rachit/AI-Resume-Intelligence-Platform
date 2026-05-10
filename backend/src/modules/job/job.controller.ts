import { NextFunction, Response } from 'express';
import { created, ok } from '../../utils/apiResponse';
import { createJobDescription, getUserJobDescription } from './job.service';
import { AuthenticatedRequest } from '../../middleware/authMiddleware';
import { CreateJobInput } from './job.types';

export async function createJobHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.userId) {
      throw new Error('Missing userId on request');
    }
    const job = await createJobDescription(req.userId, req.body as CreateJobInput);
    return created(res, job);
  } catch (err) {
    return next(err);
  }
}

export async function getJobHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.userId) {
      throw new Error('Missing userId on request');
    }
    const { jobId } = req.params;
    const job = await getUserJobDescription(req.userId, jobId);
    return ok(res, job);
  } catch (err) {
    return next(err);
  }
}

