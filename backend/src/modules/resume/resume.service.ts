import path from 'path';
import fs from 'fs';
import axios from 'axios';
import FormData from 'form-data';
import { prisma } from '../../db/prisma';
import { ApiError } from '../../utils/ApiError';
import { env } from '../../config/env';

interface CreateResumeParams {
  userId: string;
  filePath: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

export async function createResumeFromFile(params: CreateResumeParams) {
  if (!fs.existsSync(params.filePath)) {
    throw new ApiError(400, 'Uploaded file not found on server');
  }

  const mlUrl = `${env.mlServiceUrl}${env.mlParseEndpoint}`;

  const formData = new FormData();
  const fileStream = fs.createReadStream(params.filePath);
  formData.append('file', fileStream, {
    filename: params.originalName,
    contentType: params.mimeType
  });

  let extractedText: string;

  try {
    const response = await axios.post(
      mlUrl,
      formData,
      {
        headers: formData.getHeaders(),
        maxBodyLength: 25 * 1024 * 1024
      }
    );
    if (!response.data || typeof response.data.text !== 'string') {
      throw new Error('ML service parse response missing text');
    }
    extractedText = response.data.text;
  } catch (err) {
    throw new ApiError(502, 'Failed to parse resume via ML service', err);
  }

  const storagePath = path.relative(process.cwd(), params.filePath);

  const resume = await prisma.resume.create({
    data: {
      userId: params.userId,
      originalName: params.originalName,
      mimeType: params.mimeType,
      sizeBytes: params.sizeBytes,
      storagePath,
      extractedText
    }
  });

  return resume;
}

export async function getUserResume(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId }
  });
  if (!resume) {
    throw new ApiError(404, 'Resume not found');
  }
  return resume;
}

