import { NextFunction, Response } from 'express';
import { created, ok } from '../../utils/apiResponse';
import { createResumeFromFile, getUserResume } from './resume.service';
import { AuthenticatedRequest } from '../../middleware/authMiddleware';
import { ApiError } from '../../utils/ApiError';

export async function uploadResumeHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.userId) {
      throw new Error('Missing userId on request');
    }
    const file = (req as any).file as Express.Multer.File | undefined;
    if (!file) {
      return next(new ApiError(400, 'No file uploaded'));
    }

    const resume = await createResumeFromFile({
      userId: req.userId,
      filePath: file.path,
      originalName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size
    });

    return created(res, {
      id: resume.id,
      originalName: resume.originalName,
      mimeType: resume.mimeType,
      sizeBytes: resume.sizeBytes,
      extractedText: resume.extractedText,
      createdAt: resume.createdAt
    });
  } catch (err) {
    return next(err);
  }
}

export async function getResumeHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.userId) {
      throw new Error('Missing userId on request');
    }
    const { resumeId } = req.params;
    const resume = await getUserResume(req.userId, resumeId);
    return ok(res, resume);
  } catch (err) {
    return next(err);
  }
}

