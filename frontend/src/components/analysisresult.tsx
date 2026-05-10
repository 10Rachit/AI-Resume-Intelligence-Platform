import React from 'react';
import { useAppSelector } from '../hooks/useAppSelector';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { selectResume } from '../features/resume/resumeSlice';
import { selectJob } from '../features/job/jobSlice';
import {
  createAnalysis,
  selectAnalysis,
  selectAnalysisStatus,
  selectAnalysisError
} from '../features/analysis/analysisSlice';
import { Spinner } from './Spinner';
import { ScoreCard } from './ScoreCard';
import { SuggestionsList } from './SuggestionsList';

export const AnalysisResult: React.FC = () => {
  const dispatch = useAppDispatch();
  const resume = useAppSelector(selectResume);
  const job = useAppSelector(selectJob);
  const analysis = useAppSelector(selectAnalysis);
  const status = useAppSelector(selectAnalysisStatus);
  const error = useAppSelector(selectAnalysisError);

  const canAnalyze = !!resume && !!job && status !== 'running';

  const handleAnalyze = () => {
    if (!resume || !job) return;
    dispatch(createAnalysis({ resumeId: resume.id, jobId: job.id }));
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 mt-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            3. Run ATS & similarity analysis
          </h2>
          <p className="text-xs text-slate-400">
            We compute semantic similarity, TF-IDF overlap, and a model-driven ATS score.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={!canAnalyze}
          className="inline-flex items-center gap-2 rounded-md bg-primary-600 px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'running' && <Spinner />}
          <span>
            {status === 'running'
              ? 'Analyzing...'
              : !resume || !job
              ? 'Upload resume & JD first'
              : 'Analyze'}
          </span>
        </button>
      </div>

      {error && <p className="text-xs text-rose-400 mt-2">{error}</p>}

      {analysis && (
        <>
          <ScoreCard
            atsScore={analysis.atsScore}
            sbert={analysis.sbertSimilarity}
            tfidf={analysis.tfidfSimilarity}
          />
          <SuggestionsList
            skills={analysis.suggestionsJson.skills_to_add}
            keywords={analysis.suggestionsJson.keywords_to_add}
            bullets={analysis.suggestionsJson.bullet_rewrites}
          />
          <div className="mt-6 bg-slate-950/70 border border-slate-800 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-200 mb-2">
              Engineered feature breakdown
            </p>
            <dl className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              {Object.entries(analysis.featuresJson).map(([key, value]) => (
                <div key={key} className="flex flex-col">
                  <dt className="text-slate-400">{key}</dt>
                  <dd className="text-slate-100 font-medium">
                    {typeof value === 'number' ? value.toFixed(3) : String(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </>
      )}
    </section>
  );
};