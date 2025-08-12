import { simulateNetworkDelay } from './api';

export const authService = {
  async login(username, password) {
    await simulateNetworkDelay();
    if (username === 'admin' && password === 'password') {
      localStorage.setItem('isAuthenticated', 'true');
      return { success: true, message: 'Login successful' };
    }
    return { success: false, message: 'Invalid credentials' };
  },

  async logout() {
    await simulateNetworkDelay();
    localStorage.removeItem('isAuthenticated');
  },

  isAuthenticated() {
    return localStorage.getItem('isAuthenticated') === 'true';
  },
};