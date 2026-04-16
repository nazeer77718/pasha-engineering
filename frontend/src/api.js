import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const BACKEND_BASE_URL = process.env.REACT_APP_API_URL?.replace(/\/api$/, '') || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const auth = sessionStorage.getItem('adminAuth');
  if (auth) {
    config.headers.Authorization = `Bearer ${auth}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
};

// Categories API
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  create: (name, imageFile) => {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('image', imageFile);
    return api.post('/categories', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  update: (id, name, imageFile) => {
    const formData = new FormData();
    if (name) formData.append('name', name);
    if (imageFile) formData.append('image', imageFile);
    return api.put(`/categories/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  delete: (id) => api.delete(`/categories/${id}`),
};

// Images API
export const imageAPI = {
  getByCategory: (categoryId) => api.get(`/images/${categoryId}`),
  upload: (categoryId, file) => {
    const formData = new FormData();
    formData.append('categoryId', categoryId);
    formData.append('image', file);
    return api.post('/images/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  delete: (imageId) => api.delete(`/images/${imageId}`),
};

export const adminAPI = {
  getProfile: () => api.get('/admin/profile'),
  updateProfile: (data, photoFile) => {
    const formData = new FormData();
    if (data.name) formData.append('name', data.name);
    if (data.email) formData.append('email', data.email);
    if (data.phone) formData.append('phone', data.phone);
    if (photoFile) formData.append('photo', photoFile);
    return api.put('/admin/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export { BACKEND_BASE_URL };
export default api;
