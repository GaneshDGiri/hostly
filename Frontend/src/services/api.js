import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({ baseURL: API_URL });

// Helper to attach token
const authHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Existing
export const saveAssetProject = async (formData) => { /* ... */ };

// New User API calls
export const registerUser = async (data) => await apiClient.post('/users/register', data);
export const loginUser = async (data) => await apiClient.post('/users/login', data);
export const getProfile = async () => await apiClient.get('/users/profile', { headers: authHeader() });
export const updateProfile = async (data) => await apiClient.put('/users/profile', data, { headers: authHeader() });
export const buyPlan = async (planName) => await apiClient.post('/users/buy-plan', { planName }, { headers: authHeader() });