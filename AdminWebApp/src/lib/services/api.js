export const API_BASE_URL = '/api/v1';

export const simulateNetworkDelay = (ms = 500) => new Promise(res => setTimeout(res, ms));

export const generateId = (prefix = 'ID') => `${prefix}${Date.now()}${Math.random().toString(36).substr(2, 5)}`;