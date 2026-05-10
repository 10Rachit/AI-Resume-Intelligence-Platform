import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '../../services/apiClient';
import type { RootState } from '../../store/store';
import type { ApiResponse, AuthPayload } from '../../types/api';
import type { AuthState } from './auth.types';

interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput extends LoginInput {
  name: string;
}

const initialState: AuthState = {
  user: null,
  token: null,
  status: 'idle',
  error: null
};

export const login = createAsyncThunk<AuthPayload, LoginInput, { rejectValue: string }>(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await apiClient.post<ApiResponse<AuthPayload>>('/auth/login', payload);
      if (!res.data.success) {
        return rejectWithValue('Login failed');
      }
      return res.data.data;
    } catch (err: any) {
      const message = err?.response?.data?.error || 'Login failed';
      return rejectWithValue(message);
    }
  }
);

export const register = createAsyncThunk<AuthPayload, RegisterInput, { rejectValue: string }>(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await apiClient.post<ApiResponse<AuthPayload>>('/auth/register', payload);
      if (!res.data.success) {
        return rejectWithValue('Registration failed');
      }
      return res.data.data;
    } catch (err: any) {
      const message = err?.response?.data?.error || 'Registration failed';
      return rejectWithValue(message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(login.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<AuthPayload>) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Login failed';
      })
      .addCase(register.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action: PayloadAction<AuthPayload>) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Registration failed';
      });
  }
});

export const { logout } = authSlice.actions;

export const selectIsAuthenticated = (state: RootState) => !!state.auth.token;
export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectAuthError = (state: RootState) => state.auth.error;

export default authSlice.reducer;