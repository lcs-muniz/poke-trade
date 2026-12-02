import axios from 'axios';
import { obterTokenSessao, limparSessao } from '../utils/security';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 12000
});

api.interceptors.request.use((config) => {
  const token = obterTokenSessao();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && obterTokenSessao()) {
      limparSessao();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;