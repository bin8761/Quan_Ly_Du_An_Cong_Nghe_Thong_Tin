import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, AuthTokens, AuthState, RegisterResponse } from '../types/auth'
import { authApi } from '../services/authApi'

interface AuthStore extends AuthState {
  login: (email: string, password: string) => Promise<void>
  register: (data: any) => Promise<RegisterResponse>
  logout: () => Promise<void>
  refreshToken: () => Promise<void>
  forgotPassword: (email: string) => Promise<void>
  resetPassword: (token: string, newPassword: string, confirmPassword: string) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string, confirmPassword: string) => Promise<void>
  setUser: (user: User | null) => void
  setTokens: (tokens: AuthTokens | null) => void
  initializeAuth: () => Promise<void>
  clearAuth: () => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true })
        try {
          const response = await authApi.login({ email, password })
          set({
            user: response.user,
            tokens: response.tokens,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      register: async (data: any) => {
        set({ isLoading: true })
        try {
          const response = await authApi.register(data)
          if (response.tokens) {
            set({
              user: response.user,
              tokens: response.tokens,
              isAuthenticated: true,
              isLoading: false,
            })
          } else {
            set({ isLoading: false })
          }
          return response
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: async () => {
        const { tokens } = get()
        if (tokens) {
          try {
            await authApi.logout()
          } catch (error) {
            console.error('Logout error:', error)
          }
        }
        get().clearAuth()
      },

      refreshToken: async () => {
        const { tokens } = get()
        if (!tokens) return

        try {
          const response = await authApi.refresh(tokens.refreshToken)
          set({
            tokens: response.tokens,
            isAuthenticated: true,
          })
        } catch (error) {
          get().clearAuth()
          throw error
        }
      },

      forgotPassword: async (email: string) => {
        await authApi.forgotPassword({ email })
      },

      resetPassword: async (token: string, newPassword: string, confirmPassword: string) => {
        await authApi.resetPassword({ token, newPassword, confirmPassword })
      },

      changePassword: async (currentPassword: string, newPassword: string, confirmPassword: string) => {
        const response = await authApi.changePassword({ currentPassword, newPassword, confirmPassword })
        set({
          user: response.user,
          tokens: response.tokens,
        })
      },

      setUser: (user: User | null) => {
        set({ user })
      },

      setTokens: (tokens: AuthTokens | null) => {
        set({ tokens })
      },

      initializeAuth: async () => {
        set({ isLoading: true })
        const { tokens } = get()
        
        if (!tokens) {
          set({ isLoading: false })
          return
        }

        // Check if token is expired
        const now = new Date().getTime()
        const expiresAt = new Date(tokens.expiresAt).getTime()
        
        if (expiresAt <= now) {
          // Token expired, try to refresh
          try {
            await get().refreshToken()
          } catch (error) {
            get().clearAuth()
          }
        } else {
          set({ isAuthenticated: true })
        }
        
        set({ isLoading: false })
      },

      clearAuth: () => {
        set({
          user: null,
          tokens: null,
          isAuthenticated: false,
          isLoading: false,
        })
      },
    }),
    {
      name: 'beveragehub-auth',
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
