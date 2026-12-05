import axios, { type AxiosInstance } from 'axios';

export interface ApiEnvironmentConfig {
  baseUrl: string;
  appMode: string;
  backendEnabled: boolean;
  supabaseUrlConfigured: boolean;
}

const viteEnv = import.meta.env ?? {};

export const API_CONFIG: ApiEnvironmentConfig = {
  baseUrl: viteEnv.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  appMode: viteEnv.VITE_APP_MODE || 'demo',
  backendEnabled: false,
  supabaseUrlConfigured: Boolean(
    viteEnv.VITE_SUPABASE_URL &&
      !String(viteEnv.VITE_SUPABASE_URL).includes('your-project-ref')
  ),
};

/**
 * Centralised Axios client prepared for Phase 2 (FastAPI) and Phase 10 (ML integration).
 * Currently dormant while running in client-side demonstration mode.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  // Phase 2/10 placeholder: attach Supabase Auth session JWT when authentication is implemented.
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);
