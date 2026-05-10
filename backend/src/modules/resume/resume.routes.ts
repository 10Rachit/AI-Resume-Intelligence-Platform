import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { uploadResumeHandler, getResumeHandler } from './resume.controller';
import { requireAuth } from '../../middleware/authMiddleware';
import { ApiError } from '../../utils/ApiError';

const router = Router();

const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const timestamp = Date.now();
    cb(null, `${timestamp}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024
  },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (!allowed.includes(file.mimetype)) {
      return cb(
        new ApiError(400, 'Only PDF and DOC/DOCX files are allowed')
      );
    }
    cb(null, true);
  }
});

router.post('/upload', requireAuth, upload.single('file'), uploadResumeHandler);
router.get('/:resumeId', requireAuth, getResumeHandler);

export default router;

