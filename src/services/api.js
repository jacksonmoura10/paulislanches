import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // Backend pode demorar para "acordar"; sem timeout a tela fica vazia para sempre.
  timeout: 60000,
});

api.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('@paulislanches:token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);