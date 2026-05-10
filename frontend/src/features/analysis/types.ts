import type { Analysis } from '../../types/api';

export interface AnalysisState {
  current: Analysis | null;
  status: 'idle' | 'running' | 'succeeded' | 'failed';
  error: string | null;
}