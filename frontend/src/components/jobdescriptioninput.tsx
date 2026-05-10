import React, { useState } from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import {
  createJob,
  selectJob,
  selectJobStatus,
  selectJobError
} from '../features/job/jobSlice';
import { Spinner } from './Spinner';

export const JobDescriptionInput: React.FC = () => {
  const dispatch = useAppDispatch();
  const job = useAppSelector(selectJob);
  const status = useAppSelector(selectJobStatus);
  const error = useAppSelector(selectJobError);

  const [title, setTitle] = useState(job?.title ?? '');
  const [company, setCompany] = useState(job?.company ?? '');
  const [description, setDescription] = useState(job?.descriptionText ?? '');

  const disabled = status === 'saving';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !company || !description) return;
    dispatch(createJob({ title, company, description }));
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 mt-4">
      <h2 className="text-sm font-semibold text-slate-100 mb-2">
        2. Paste the job description
      </h2>
      <p className="text-xs text-slate-400 mb-3">
        We normalize and analyze the JD for keyword and semantic matching.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            placeholder="Job title (e.g., Senior ML Engineer)"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="flex-1 rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
          <input
            type="text"
            placeholder="Company"
            value={company}
            onChange={e => setCompany(e.target.value)}
            className="flex-1 rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>
        <textarea
          rows={6}
          placeholder="Paste the full job description here..."
          value={description}
          onChange={e => setDescription(e.target.value)}
          className="w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
        <div className="flex items-center justify-between">
          <button
            type="submit"
            disabled={disabled}
            className="inline-flex items-center gap-2 rounded-md bg-primary-600 px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {disabled && <Spinner />}
            <span>{disabled ? 'Saving...' : 'Save JD'}</span>
          </button>
          {job && (
            <p className="text-xs text-emerald-400">
              Saved for {job.company} – {job.title}
            </p>
          )}
        </div>
        {error && <p className="text-xs text-rose-400">{error}</p>}
      </form>
    </section>
  );
};