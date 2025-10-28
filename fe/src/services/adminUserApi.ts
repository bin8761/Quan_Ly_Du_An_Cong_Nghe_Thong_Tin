import api from './authApi'

export interface User {
  id: string
  email: string
  fullName: string
  phone?: string | null
  role: 'ADMIN' | 'CUSTOMER'
  failedAttempts: number
  lockedUntil?: string | null
  createdAt: string
  updatedAt: string
}

export interface UserWithStats extends User {
  _count?: {
    orders: number
    sessions: number
  }
}

export interface GetAllUsersResponse {
  users: User[]
  pagination: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface UserStats {
  totalUsers: number
  totalAdmins: number
  totalCustomers: number
  lockedUsers: number
  newUsersThisWeek: number
}

export interface GetAllUsersParams {
  page?: number
  limit?: number
  role?: 'ADMIN' | 'CUSTOMER'
  search?: string
}

class AdminUserApi {
  /**
   * Get all users with pagination and filtering
   */
  async getAllUsers(params?: GetAllUsersParams): Promise<GetAllUsersResponse> {
    const response = await api.get('/api/admin/users', { params })
    return response.data
  }

  /**
   * Get user statistics
   */
  async getUserStats(): Promise<UserStats> {
    const response = await api.get('/api/admin/users/stats')
    return response.data
  }

  /**
   * Get user by ID with detailed information
   */
  async getUserById(userId: string): Promise<UserWithStats> {
    const response = await api.get(`/api/admin/users/${userId}`)
    return response.data
  }

  /**
   * Unlock a user account
   */
  async unlockUser(userId: string): Promise<{ message: string; user: User }> {
    const response = await api.post(`/api/admin/users/${userId}/unlock`, {})
    return response.data
  }

  /**
   * Update user role
   */
  async updateUserRole(
    userId: string,
    newRole: 'ADMIN' | 'CUSTOMER'
  ): Promise<{ message: string; user: User }> {
    const response = await api.put(`/api/admin/users/${userId}/role`, { newRole })
    return response.data
  }

  /**
   * Delete user account
   */
  async deleteUser(userId: string): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/api/admin/users/${userId}`)
    return response.data
  }
}

export const adminUserApi = new AdminUserApi()

