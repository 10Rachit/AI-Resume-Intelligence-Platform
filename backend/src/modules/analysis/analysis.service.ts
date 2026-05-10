import axios from 'axios';
import { prisma } from '../../db/prisma';
import { ApiError } from '../../utils/ApiError';
import { env } from '../../config/env';
import { MlAnalyzeResponse } from './analysis.types';

export async function createAnalysis(
  userId: string,
  resumeId: string,
  jobId: string
) {
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId }
  });
  if (!resume) {
    throw new ApiError(404, 'Resume not found');
  }

  const job = await prisma.jobDescription.findFirst({
    where: { id: jobId, userId }
  });
  if (!job) {
    throw new ApiError(404, 'Job description not found');
  }

  const mlUrl = `${env.mlServiceUrl}${env.mlAnalyzeEndpoint}`;

  let mlResult: MlAnalyzeResponse;
  try {
    const response = await axios.post<MlAnalyzeResponse>(mlUrl, {
      resume_text: resume.extractedText,
      job_description: job.descriptionText
    });
    mlResult = response.data;
  } catch (err) {
    throw new ApiError(502, 'Failed to analyze via ML service', err);
  }

  const analysis = await prisma.analysis.create({
    data: {
      userId,
      resumeId,
      jobDescriptionId: job.id,
      atsScore: mlResult.ats_score,
      sbertSimilarity: mlResult.similarity.sbert_cosine,
      tfidfSimilarity: mlResult.similarity.tfidf_cosine,
      featuresJson: mlResult.features,
      suggestionsJson: mlResult.suggestions
    }
  });

  return analysis;
}

export async function getAnalysis(userId: string, analysisId: string) {
  const analysis = await prisma.analysis.findFirst({
    where: { id: analysisId, userId }
  });
  if (!analysis) {
    throw new ApiError(404, 'Analysis not found');
  }
  return analysis;
}

