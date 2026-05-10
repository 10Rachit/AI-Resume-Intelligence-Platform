export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface Resume {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  extractedText: string;
  createdAt: string;
}

export interface JobDescription {
  id: string;
  title: string;
  company: string;
  descriptionText: string;
  createdAt: string;
}

export interface Analysis {
  id: string;
  userId: string;
  resumeId: string;
  jobDescriptionId: string;
  atsScore: number;
  sbertSimilarity: number;
  tfidfSimilarity: number;
  featuresJson: Record<string, number>;
  suggestionsJson: {
    skills_to_add: string[];
    keywords_to_add: string[];
    bullet_rewrites: string[];
  };
  createdAt: string;
}