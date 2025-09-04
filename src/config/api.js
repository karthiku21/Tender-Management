// API Configuration
export const API_CONFIG = {
  // Use environment variable or fallback to localhost for development
  BASE_URL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
  TIMEOUT: 10000,
  ENDPOINTS: {
    TENDERS: '/tenders',
    BIDS: '/bids',
    USERS: '/users',
    CONTRACTS: '/contracts',
    BLOCKCHAIN: '/blockchain',
    HEALTH: '/health'
  }
}

// Create axios instance with default configuration
import axios from 'axios'

export const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)
