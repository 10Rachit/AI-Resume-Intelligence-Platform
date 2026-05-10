import React from 'react';
import { ResumeUpload } from '../components/ResumeUpload';
import { JobDescriptionInput } from '../components/JobDescriptionInput';
import { AnalysisResult } from '../components/AnalysisResult';

export const DashboardPage: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="mb-2">
        <h1 className="text-xl font-semibold text-slate-100">
          ATS-aligned Resume Intelligence
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Upload a resume, paste a job description, and get deterministic ATS scores,
          semantic similarity, and structured improvement suggestions that stay faithful
          to your actual content.
        </p>
      </div>
      <ResumeUpload />
      <JobDescriptionInput />
      <AnalysisResult />
    </div>
  );
};