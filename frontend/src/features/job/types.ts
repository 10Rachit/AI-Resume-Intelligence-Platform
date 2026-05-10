import type { JobDescription } from '../../types/api';

export interface JobState {
  current: JobDescription | null;
  status: 'idle' | 'saving' | 'succeeded' | 'failed';
  error: string | null;
}