import React from 'react';

interface Props {
  skills: string[];
  keywords: string[];
  bullets: string[];
}

export const SuggestionsList: React.FC<Props> = ({ skills, keywords, bullets }) => {
  return (
    <div className="grid md:grid-cols-3 gap-4 mt-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold text-slate-100 mb-2">
          Skills to Highlight / Add
        </h3>
        {skills.length === 0 ? (
          <p className="text-xs text-slate-400">No obvious missing skills detected.</p>
        ) : (
          <ul className="text-xs text-slate-200 space-y-1">
            {skills.map(skill => (
              <li key={skill} className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-primary-500" />
                {skill}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold text-slate-100 mb-2">
          Keywords to Integrate
        </h3>
        {keywords.length === 0 ? (
          <p className="text-xs text-slate-400">
            Your resume already covers key terms from the job description.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1">
            {keywords.map(word => (
              <span
                key={word}
                className="text-xs px-2 py-1 rounded-full bg-slate-800 text-slate-100"
              >
                {word}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold text-slate-100 mb-2">
          Bullet Rewrites (Safe)
        </h3>
        {bullets.length === 0 ? (
          <p className="text-xs text-slate-400">
            No bullet improvements suggested based on the current parsing.
          </p>
        ) : (
          <ul className="text-xs text-slate-200 space-y-2">
            {bullets.map((line, idx) => (
              <li key={idx} className="border border-slate-800 rounded-md p-2 bg-slate-950/60">
                {line}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};