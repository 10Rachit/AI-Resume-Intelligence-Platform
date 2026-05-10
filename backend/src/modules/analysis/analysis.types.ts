export interface CreateAnalysisInput {
  resumeId: string;
  jobId: string;
}

export interface MlAnalyzeResponse {
  similarity: {
    sbert_cosine: number;
    tfidf_cosine: number;
  };
  ats_score: number;
  features: Record<string, unknown>;
  suggestions: {
    skills_to_add: string[];
    keywords_to_add: string[];
    bullet_rewrites: string[];
  };
}

