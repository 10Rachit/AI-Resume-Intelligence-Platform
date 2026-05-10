import { prisma } from '../../db/prisma';
import { ApiError } from '../../utils/ApiError';
import { CreateJobInput } from './job.types';

export async function createJobDescription(userId: string, input: CreateJobInput) {
  const job = await prisma.jobDescription.create({
    data: {
      userId,
      title: input.title,
      company: input.company,
      descriptionText: input.description
    }
  });

  return job;
}

export async function getUserJobDescription(userId: string, jobId: string) {
  const job = await prisma.jobDescription.findFirst({
    where: { id: jobId, userId }
  });
  if (!job) {
    throw new ApiError(404, 'Job description not found');
  }
  return job;
}

