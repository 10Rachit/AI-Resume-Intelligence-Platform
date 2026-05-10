import React from 'react';

interface Props {
  atsScore: number;
  sbert: number;
  tfidf: number;
}

export const ScoreCard: React.FC<Props> = ({ atsScore, sbert, tfidf }) => {
  const atsColor =
    atsScore >= 80 ? 'bg-emerald-600' : atsScore >= 60 ? 'bg-amber-500' : 'bg-rose-600';

  return (
    <div className="grid md:grid-cols-3 gap-4 mt-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          ATS Score
        </p>
        <p className="mt-2 text-3xl font-semibold text-slate-100">{Math.round(atsScore)}</p>
        <div className="mt-3 h-2 rounded-full bg-slate-800">
          <div
            className={`h-2 rounded-full ${atsColor}`}
            style={{ width: `${Math.max(0, Math.min(100, atsScore))}%` }}
          />
        </div>
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          SBERT Similarity
        </p>
        <p className="mt-2 text-3xl font-semibold text-slate-100">
          {(sbert * 100).toFixed(1)}%
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Semantic match between resume and job description.
        </p>
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          TF-IDF Similarity
        </p>
        <p className="mt-2 text-3xl font-semibold text-slate-100">
          {(tfidf * 100).toFixed(1)}%
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Keyword-level overlap and relevance.
        </p>
      </div>
    </div>
  );
};