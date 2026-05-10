import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../store/store';
import type { AnalysisState } from './types';
import type { Analysis, ApiResponse } from '../../types/api';
import { apiClient } from '../../services/apiClient';

interface CreateAnalysisArgs {
  resumeId: string;
  jobId: string;
}

const initialState: AnalysisState = {
  current: null,
  status: 'idle',
  error: null
};

export const createAnalysis = createAsyncThunk<
  Analysis,
  CreateAnalysisArgs,
  { state: RootState; rejectValue: string }
>('analysis/create', async (payload, { getState, rejectWithValue }) => {
  const token = getState().auth.token;
  if (!token) return rejectWithValue('Not authenticated');

  try {
    const res = await apiClient.post<ApiResponse<Analysis>>('/analysis', payload, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    if (!res.data.success) return rejectWithValue('Failed to run analysis');
    return res.data.data;
  } catch (err: any) {
    const message = err?.response?.data?.error || 'Failed to run analysis';
    return rejectWithValue(message);
  }
});

const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(createAnalysis.pending, state => {
        state.status = 'running';
        state.error = null;
      })
      .addCase(createAnalysis.fulfilled, (state, action: PayloadAction<Analysis>) => {
        state.status = 'succeeded';
        state.current = action.payload;
      })
      .addCase(createAnalysis.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to run analysis';
      });
  }
});

export const selectAnalysis = (state: RootState) => state.analysis.current;
export const selectAnalysisStatus = (state: RootState) => state.analysis.status;
export const selectAnalysisError = (state: RootState) => state.analysis.error;

export default analysisSlice.reducer;