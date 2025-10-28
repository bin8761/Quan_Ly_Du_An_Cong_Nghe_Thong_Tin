import api from './authApi'

export interface UpdateProfileInput {
  fullName?: string
  phone?: string | null
}

export interface User {
  id: string
  email: string
  fullName: string
  phone: string | null
  role: 'ADMIN' | 'CUSTOMER'
  createdAt: string
  updatedAt: string
}

export interface UpdateProfileResponse {
  user: User
}

export const profileApi = {
  updateProfile: async (data: UpdateProfileInput): Promise<UpdateProfileResponse> => {
    const response = await api.put('/api/profile', data)
    return response.data
  },
}

