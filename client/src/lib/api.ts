import axios from 'axios';

const TOKEN_KEY = 'tkps.token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Same-origin relative base URL. In dev, Vite proxies /api to the backend.
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Normalise an axios error into a readable message. */
export const apiError = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string; details?: Array<{ message: string }> } | undefined;
    if (data?.details?.length) {
      return data.details.map((d) => d.message).join(', ');
    }
    return data?.error || err.message;
  }
  return 'Something went wrong. Please try again.';
};
