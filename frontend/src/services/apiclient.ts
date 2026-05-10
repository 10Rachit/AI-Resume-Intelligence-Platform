import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

export const apiClient = axios.create({
  baseURL,
  timeout: 20000
});

// Note: Authorization headers are set per-request in thunks so they always
// use the latest token from Redux state.