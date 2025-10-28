import axios from 'axios'
import { 
  LoginCredentials, 
  RegisterData, 
  ForgotPasswordData, 
  ResetPasswordData, 
  ChangePasswordData,
  LoginResponse,
  RegisterResponse 
} from '../types/auth'

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3000'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('beveragehub-auth')
    if (token) {
      try {
        const authData = JSON.parse(token)
        if (authData.state?.tokens?.accessToken) {
          config.headers.Authorization = `Bearer ${authData.state.tokens.accessToken}`
        }
      } catch (error) {
        console.error('Error parsing auth token:', error)
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const token = localStorage.getItem('beveragehub-auth')
        if (token) {
          const authData = JSON.parse(token)
          const refreshToken = authData.state?.tokens?.refreshToken

          if (refreshToken) {
            const response = await api.post('/api/auth/refresh', {
              refreshToken
            })

            const newTokens = response.data.tokens
            const updatedAuthData = {
              ...authData,
              state: {
                ...authData.state,
                tokens: newTokens,
                isAuthenticated: true
              }
            }
            localStorage.setItem('beveragehub-auth', JSON.stringify(updatedAuthData))

            // Retry original request with new token
            originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`
            return api(originalRequest)
          }
        }
      } catch (refreshError) {
        // Refresh failed, clear auth and redirect to login
        localStorage.removeItem('beveragehub-auth')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await api.post('/api/auth/login', credentials)
    return response.data
  },

  register: async (data: RegisterData): Promise<RegisterResponse> => {
    const response = await api.post('/api/auth/register', data)
    return response.data
  },

  logout: async (): Promise<void> => {
    await api.post('/api/auth/logout', { all: true })
  },

  refresh: async (refreshToken: string): Promise<LoginResponse> => {
    const response = await api.post('/api/auth/refresh', { refreshToken })
    return response.data
  },

  forgotPassword: async (data: ForgotPasswordData): Promise<{ message: string }> => {
    const response = await api.post('/api/auth/forgot-password', data)
    return response.data
  },

  resetPassword: async (data: ResetPasswordData): Promise<{ message: string }> => {
    const response = await api.post('/api/auth/reset-password', data)
    return response.data
  },

  changePassword: async (data: ChangePasswordData): Promise<LoginResponse> => {
    const response = await api.patch('/api/auth/change-password', data)
    return response.data
  },
}

export default api
