import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/constants';

// Create axios instance
const api = axios.create({
  baseURL: API_ENDPOINTS.BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    // Get token from AsyncStorage
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    
    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Try to refresh token
        const refreshToken = await AsyncStorage.getItem('@refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_ENDPOINTS.BASE_URL}/auth/refresh`, {
            refreshToken,
          });
          
          const { token, refreshToken: newRefreshToken } = response.data;
          
          // Store new tokens
          await AsyncStorage.setItem('@auth_token', token);
          if (newRefreshToken) {
            await AsyncStorage.setItem('@refresh_token', newRefreshToken);
          }
          
          // Update authorization header
          originalRequest.headers.Authorization = `Bearer ${token}`;
          
          // Retry original request
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        // Clear tokens and redirect to login
        await AsyncStorage.multiRemove(['@auth_token', '@refresh_token', '@user_data']);
        // You can dispatch a logout action here if using Redux
      }
    }
    
    // Handle network errors
    if (!error.response) {
      return Promise.reject({
        message: 'Network error. Please check your internet connection.',
        isNetworkError: true,
      });
    }
    
    // Handle server errors
    const { status, data } = error.response;
    let message = 'An error occurred';
    
    if (data?.message) {
      message = data.message;
    } else if (status === 404) {
      message = 'Resource not found';
    } else if (status >= 500) {
      message = 'Server error. Please try again later.';
    }
    
    return Promise.reject({
      message,
      status,
      data,
    });
  }
);

// API methods
export const apiService = {
  // Auth
  login: (phone, password) => 
    api.post(`${API_ENDPOINTS.AUTH}/login`, { phone, password }),
  
  register: (userData) => 
    api.post(`${API_ENDPOINTS.AUTH}/register`, userData),
  
  verifyPhone: (phone, code) => 
    api.post(`${API_ENDPOINTS.AUTH}/verify-phone`, { phone, code }),
  
  // Products
  getProducts: (params) => 
    api.get(API_ENDPOINTS.PRODUCTS, { params }),
  
  getProduct: (id) => 
    api.get(`${API_ENDPOINTS.PRODUCTS}/${id}`),
  
  createProduct: (productData) => 
    api.post(API_ENDPOINTS.PRODUCTS, productData),
  
  updateProduct: (id, updates) => 
    api.put(`${API_ENDPOINTS.PRODUCTS}/${id}`, updates),
  
  deleteProduct: (id) => 
    api.delete(`${API_ENDPOINTS.PRODUCTS}/${id}`),
  
  // Orders
  getOrders: (params) => 
    api.get(API_ENDPOINTS.ORDERS, { params }),
  
  getOrder: (id) => 
    api.get(`${API_ENDPOINTS.ORDERS}/${id}`),
  
  createOrder: (orderData) => 
    api.post(API_ENDPOINTS.ORDERS, orderData),
  
  updateOrderStatus: (id, status, note) => 
    api.put(`${API_ENDPOINTS.ORDERS}/${id}/status`, { status, note }),
  
  cancelOrder: (id, reason) => 
    api.post(`${API_ENDPOINTS.ORDERS}/${id}/cancel`, { reason }),
  
  // Shops
  getShops: (params) => 
    api.get(API_ENDPOINTS.SHOPS, { params }),
  
  getShop: (id) => 
    api.get(`${API_ENDPOINTS.SHOPS}/${id}`),
  
  updateShop: (id, updates) => 
    api.put(`${API_ENDPOINTS.SHOPS}/${id}`, updates),
  
  // Notices
  getNotices: (params) => 
    api.get(API_ENDPOINTS.NOTICES, { params }),
  
  createNotice: (noticeData) => 
    api.post(API_ENDPOINTS.NOTICES, noticeData),
  
  deleteNotice: (id) => 
    api.delete(`${API_ENDPOINTS.NOTICES}/${id}`),
  
  // Analytics
  getAnalytics: (params) => 
    api.get(API_ENDPOINTS.ANALYTICS, { params }),
  
  getPredictions: (shopId, params) => 
    api.get(`${API_ENDPOINTS.PREDICTIONS}/${shopId}`, { params }),
  
  // Users
  getUser: (id) => 
    api.get(`${API_ENDPOINTS.USERS}/${id}`),
  
  updateUser: (id, updates) => 
    api.put(`${API_ENDPOINTS.USERS}/${id}`, updates),
  
  // File upload
  uploadFile: (file, type = 'product') => {
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      type: file.type || 'image/jpeg',
      name: file.name || `upload_${Date.now()}.jpg`,
    });
    formData.append('type', type);
    
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  // Search
  search: (query, filters = {}) => 
    api.get('/search', { params: { q: query, ...filters } }),
  
  // Location
  getNearbyShops: (latitude, longitude, radius = 5) => 
    api.get('/shops/nearby', { params: { latitude, longitude, radius } }),
  
  // Delivery
  calculateDeliveryFee: (pickupLocation, deliveryLocation) => 
    api.post('/delivery/calculate-fee', { pickupLocation, deliveryLocation }),
  
  requestCourier: (orderId) => 
    api.post('/delivery/request-courier', { orderId }),
  
  trackDelivery: (orderId) => 
    api.get(`/delivery/track/${orderId}`),
};

// Helper functions
export const setAuthToken = async (token) => {
  if (token) {
    await AsyncStorage.setItem('@auth_token', token);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    await AsyncStorage.removeItem('@auth_token');
    delete api.defaults.headers.common.Authorization;
  }
};

export const setRefreshToken = async (token) => {
  if (token) {
    await AsyncStorage.setItem('@refresh_token', token);
  } else {
    await AsyncStorage.removeItem('@refresh_token');
  }
};

export const clearTokens = async () => {
  await AsyncStorage.multiRemove(['@auth_token', '@refresh_token']);
  delete api.defaults.headers.common.Authorization;
};

export default api;