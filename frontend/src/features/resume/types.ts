import type { Resume } from '../../types/api';

export interface ResumeState {
  current: Resume | null;
  status: 'idle' | 'uploading' | 'succeeded' | 'failed';
  error: string | null;
}