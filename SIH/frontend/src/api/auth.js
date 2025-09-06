import api from './axios';

// User registration
export const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

// User login
export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

// Get current user
export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

// Logout (client-side only)
export const logout = () => {
  // This is handled client-side by removing the token
  return Promise.resolve();
};

// Update user profile
export const updateProfile = async (userData) => {
  const response = await api.put('/auth/me', userData);
  return response.data;
};
