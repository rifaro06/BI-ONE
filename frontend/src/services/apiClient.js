import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
const STORAGE_BASE_URL =
  import.meta.env.VITE_STORAGE_BASE_URL ||
  (API_BASE_URL.startsWith('http')
    ? `${API_BASE_URL.replace(/\/api\/v1\/?$/, '')}/storage`
    : '/storage');

export const TOKEN_KEY = 'bione_auth_token';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractErrorMessage(err, fallback = 'Terjadi kesalahan saat memproses permintaan.') {
  const data = err?.response?.data;
  if (data?.errors) {
    const firstKey = Object.keys(data.errors)[0];
    if (firstKey && Array.isArray(data.errors[firstKey]) && data.errors[firstKey][0]) {
      return data.errors[firstKey][0];
    }
  }
  return data?.message || err?.message || fallback;
}

export function extractFieldErrors(err) {
  return err?.response?.data?.errors || {};
}

export function storageUrl(path, fallback = '/images/sekolah-1.png') {
  if (!path) return fallback;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path;
  }
  return `${STORAGE_BASE_URL}/${path}`;
}

export async function fetchAuthorizedBlobUrl(apiPath) {
  const response = await apiClient.get(apiPath, { responseType: 'blob' });
  return {
    url: URL.createObjectURL(response.data),
    type: response.headers['content-type'] || response.data.type,
  };
}
