import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../store/store';
import type { JobState } from './types';
import type { JobDescription, ApiResponse } from '../../types/api';
import { apiClient } from '../../services/apiClient';

interface CreateJobArgs {
  title: string;
  company: string;
  description: string;
}

const initialState: JobState = {
  current: null,
  status: 'idle',
  error: null
};

export const createJob = createAsyncThunk<
  JobDescription,
  CreateJobArgs,
  { state: RootState; rejectValue: string }
>('job/create', async (payload, { getState, rejectWithValue }) => {
  const token = getState().auth.token;
  if (!token) return rejectWithValue('Not authenticated');

  try {
    const res = await apiClient.post<ApiResponse<JobDescription>>('/jobs', payload, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    if (!res.data.success) return rejectWithValue('Failed to save job description');
    return res.data.data;
  } catch (err: any) {
    const message = err?.response?.data?.error || 'Failed to save job description';
    return rejectWithValue(message);
  }
});

const jobSlice = createSlice({
  name: 'job',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(createJob.pending, state => {
        state.status = 'saving';
        state.error = null;
      })
      .addCase(createJob.fulfilled, (state, action: PayloadAction<JobDescription>) => {
        state.status = 'succeeded';
        state.current = action.payload;
      })
      .addCase(createJob.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to save job description';
      });
  }
});

export const selectJob = (state: RootState) => state.job.current;
export const selectJobStatus = (state: RootState) => state.job.status;
export const selectJobError = (state: RootState) => state.job.error;

export default jobSlice.reducer;