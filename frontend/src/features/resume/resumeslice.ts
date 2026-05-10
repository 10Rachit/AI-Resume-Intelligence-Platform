import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../store/store';
import type { ResumeState } from './types';
import type { Resume, ApiResponse } from '../../types/api';
import { apiClient } from '../../services/apiClient';

interface UploadResumeArgs {
  file: File;
}

const initialState: ResumeState = {
  current: null,
  status: 'idle',
  error: null
};

export const uploadResume = createAsyncThunk<
  Resume,
  UploadResumeArgs,
  { state: RootState; rejectValue: string }
>('resume/upload', async ({ file }, { getState, rejectWithValue }) => {
  const token = getState().auth.token;
  if (!token) return rejectWithValue('Not authenticated');

  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await apiClient.post<ApiResponse<Resume>>('/resumes/upload', formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    if (!res.data.success) {
      return rejectWithValue('Upload failed');
    }
    return res.data.data;
  } catch (err: any) {
    const message = err?.response?.data?.error || 'Upload failed';
    return rejectWithValue(message);
  }
});

const resumeSlice = createSlice({
  name: 'resume',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(uploadResume.pending, state => {
        state.status = 'uploading';
        state.error = null;
      })
      .addCase(uploadResume.fulfilled, (state, action: PayloadAction<Resume>) => {
        state.status = 'succeeded';
        state.current = action.payload;
      })
      .addCase(uploadResume.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Upload failed';
      });
  }
});

export const selectResume = (state: RootState) => state.resume.current;
export const selectResumeStatus = (state: RootState) => state.resume.status;
export const selectResumeError = (state: RootState) => state.resume.error;

export default resumeSlice.reducer;