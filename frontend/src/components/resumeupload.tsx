import React, { useState } from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import {
  uploadResume,
  selectResume,
  selectResumeStatus,
  selectResumeError
} from '../features/resume/resumeSlice';
import { Spinner } from './Spinner';

export const ResumeUpload: React.FC = () => {
  const dispatch = useAppDispatch();
  const resume = useAppSelector(selectResume);
  const status = useAppSelector(selectResumeStatus);
  const error = useAppSelector(selectResumeError);
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
  };

  const handleUpload = () => {
    if (!file) return;
    dispatch(uploadResume({ file }));
  };

  const disabled = status === 'uploading';

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
      <h2 className="text-sm font-semibold text-slate-100 mb-2">
        1. Upload your resume (PDF/DOCX)
      </h2>
      <p className="text-xs text-slate-400 mb-3">
        We extract the text server-side and never mutate your content.
      </p>
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
        <input
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
          className="text-xs text-slate-100 file:mr-3 file:rounded-md file:border-0 file:bg-primary-600 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-primary-700"
        />
        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || disabled}
          className="inline-flex items-center gap-2 rounded-md bg-primary-600 px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {disabled && <Spinner />}
          <span>{disabled ? 'Uploading...' : 'Upload & Parse'}</span>
        </button>
      </div>
      {error && <p className="text-xs text-rose-400 mt-2">{error}</p>}
      {resume && (
        <div className="mt-3 text-xs text-slate-300">
          <p className="font-medium mb-1">Parsed resume snippet:</p>
          <pre className="bg-slate-950/70 border border-slate-800 rounded-md p-2 max-h-40 overflow-y-auto whitespace-pre-wrap">
            {resume.extractedText.slice(0, 800) || 'No text extracted.'}
          </pre>
        </div>
      )}
    </section>
  );
};