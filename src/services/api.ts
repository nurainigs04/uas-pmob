import axios from 'axios';
import { ProductsResponse, Product, Category, User } from '../types';

const api = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const message = error.response.data?.message || 'Terjadi kesalahan pada server';
      return Promise.reject(new Error(message));
    } else if (error.request) {
      return Promise.reject(new Error('Tidak ada koneksi internet. Periksa jaringanmu!'));
    }
    return Promise.reject(new Error('Terjadi kesalahan yang tidak diketahui'));
  }
);

export const productAPI = {
  getAll: (limit = 20, skip = 0) =>
    api.get<ProductsResponse>(`/products?limit=${limit}&skip=${skip}`).then((r) => r.data),

  search: (query: string, limit = 20, skip = 0) =>
    api.get<ProductsResponse>(`/products/search?q=${query}&limit=${limit}&skip=${skip}`).then((r) => r.data),

  getByCategory: (category: string, limit = 20, skip = 0) =>
    api.get<ProductsResponse>(`/products/category/${category}?limit=${limit}&skip=${skip}`).then((r) => r.data),

  getCategories: () =>
    api.get<Category[]>('/products/categories').then((r) => r.data),
};

export const authAPI = {
  login: (username: string, password: string) =>
    api.post<User>('/auth/login', { username, password, expiresInMins: 60 }).then((r) => r.data),
};

export default api;
