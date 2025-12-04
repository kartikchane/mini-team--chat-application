import axios from 'axios';
import { API_URL } from '../config';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  signup: (data) => api.post('/api/auth/signup', data),
  login: (data) => api.post('/api/auth/login', data),
  getCurrentUser: () => api.get('/api/auth/me')
};

// Channel endpoints
export const channelAPI = {
  getChannels: () => api.get('/api/channels'),
  createChannel: (data) => api.post('/api/channels', data),
  getChannelDetails: (channelId) => api.get(`/api/channels/${channelId}`),
  joinChannel: (channelId) => api.post(`/api/channels/${channelId}/join`),
  leaveChannel: (channelId) => api.post(`/api/channels/${channelId}/leave`),
  browseChannels: () => api.get('/api/channels/browse/all')
};

// Message endpoints
export const messageAPI = {
  getMessages: (channelId, page = 1, limit = 50) => 
    api.get(`/api/messages/channel/${channelId}`, { params: { page, limit } })
};

// User endpoints
export const userAPI = {
  getOnlineUsers: () => api.get('/api/users/online')
};

export default api;
