import { useState, useEffect } from 'react'
import { adminUserApi, User, UserStats } from '../../services/adminUserApi'

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  
  // Filter state
  const [roleFilter, setRoleFilter] = useState<'ADMIN' | 'CUSTOMER' | ''>('')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchUsers()
    fetchStats()
  }, [currentPage, roleFilter])

  const fetchUsers = async () => {
    try {
      setIsLoading(true)
      setError('')
      
      const params: any = {
        page: currentPage,
        limit: 20,
      }
      
      if (roleFilter) {
        params.role = roleFilter
      }
      
      if (searchQuery) {
        params.search = searchQuery
      }
      
      const response = await adminUserApi.getAllUsers(params)
      setUsers(response.users)
      setTotalPages(response.pagination.totalPages)
      setTotal(response.pagination.total)
    } catch (err: any) {
      console.error('Error fetching users:', err)
      setError(err.message || 'Không thể tải danh sách users')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const statsData = await adminUserApi.getUserStats()
      setStats(statsData)
    } catch (err: any) {
      console.error('Error fetching stats:', err)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchUsers()
  }

  const handleUnlockUser = async (userId: string) => {
    try {
      setError('')
      setSuccessMessage('')
      
      await adminUserApi.unlockUser(userId)
      setSuccessMessage('Mở khóa user thành công!')
      
      // Refresh list
      fetchUsers()
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err: any) {
      setError(err.message || 'Không thể mở khóa user')
    }
  }

  const handleUpdateRole = async (userId: string, newRole: 'ADMIN' | 'CUSTOMER') => {
    if (!confirm(`Bạn có chắc muốn đổi role user này thành ${newRole}?`)) {
      return
    }

    try {
      setError('')
      setSuccessMessage('')
      
      await adminUserApi.updateUserRole(userId, newRole)
      setSuccessMessage('Cập nhật role thành công!')
      
      // Refresh list
      fetchUsers()
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err: any) {
      setError(err.message || 'Không thể cập nhật role')
    }
  }

  const handleDeleteUser = async (userId: string, userEmail: string) => {
    if (!confirm(`Bạn có chắc muốn XÓA user "${userEmail}"? Hành động này KHÔNG THỂ HOÀN TÁC!`)) {
      return
    }

    try {
      setError('')
      setSuccessMessage('')
      
      await adminUserApi.deleteUser(userId)
      setSuccessMessage('Xóa user thành công!')
      
      // Refresh list
      fetchUsers()
      fetchStats()
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err: any) {
      setError(err.message || 'Không thể xóa user')
    }
  }

  if (isLoading && users.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-600">Tổng Users</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-600">Admins</p>
            <p className="text-2xl font-bold text-red-600">{stats.totalAdmins}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-600">Customers</p>
            <p className="text-2xl font-bold text-green-600">{stats.totalCustomers}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-600">Bị khóa</p>
            <p className="text-2xl font-bold text-orange-600">{stats.lockedUsers}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-600">Mới (7 ngày)</p>
            <p className="text-2xl font-bold text-blue-600">{stats.newUsersThisWeek}</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Quản lý Users
            </h1>
            
            <div className="flex gap-2">
              <button
                onClick={fetchUsers}
                className="btn-secondary"
                disabled={isLoading}
              >
                {isLoading ? 'Đang tải...' : 'Làm mới'}
              </button>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="mb-6 flex flex-col md:flex-row gap-4">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo email, tên, số điện thoại..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <button type="submit" className="btn-primary">
                Tìm kiếm
              </button>
            </form>
            
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as any)
                setCurrentPage(1)
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Tất cả roles</option>
              <option value="ADMIN">Admin</option>
              <option value="CUSTOMER">Customer</option>
            </select>
          </div>

          {/* Messages */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-6">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md mb-6">
              {successMessage}
            </div>
          )}

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày tạo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {user.fullName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {user.email}
                        </div>
                        {user.phone && (
                          <div className="text-sm text-gray-500">
                            {user.phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.role === 'ADMIN' 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {user.role === 'ADMIN' ? 'Admin' : 'Customer'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.failedAttempts > 0 || user.lockedUntil ? (
                        <div>
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                            Bị khóa
                          </span>
                          {user.lockedUntil && (
                            <div className="text-xs text-gray-500 mt-1">
                              Đến: {new Date(user.lockedUntil).toLocaleString('vi-VN')}
                            </div>
                          )}
                          {user.failedAttempts > 0 && (
                            <div className="text-xs text-gray-500 mt-1">
                              {user.failedAttempts} lần thất bại
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Hoạt động
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      {(user.failedAttempts > 0 || user.lockedUntil) && (
                        <button
                          onClick={() => handleUnlockUser(user.id)}
                          className="text-green-600 hover:text-green-900 font-medium"
                        >
                          Mở khóa
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleUpdateRole(
                          user.id, 
                          user.role === 'ADMIN' ? 'CUSTOMER' : 'ADMIN'
                        )}
                        className="text-blue-600 hover:text-blue-900 font-medium"
                      >
                        {user.role === 'ADMIN' ? '→ Customer' : '→ Admin'}
                      </button>
                      
                      <button
                        onClick={() => handleDeleteUser(user.id, user.email)}
                        className="text-red-600 hover:text-red-900 font-medium"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Hiển thị trang {currentPage} / {totalPages} (Tổng: {total} users)
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  ← Trước
                </button>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Sau →
                </button>
              </div>
            </div>
          )}

          {users.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <p className="text-gray-500">Không có users nào</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
