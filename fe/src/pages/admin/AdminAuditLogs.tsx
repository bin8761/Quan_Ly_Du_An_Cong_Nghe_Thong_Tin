import { useState, useEffect } from 'react'
import api from '../../services/authApi'

interface AuditLog {
  id: string
  userId?: string | null
  userEmail?: string | null
  eventType: string
  ipAddress?: string | null
  userAgent?: string | null
  metadata?: any
  createdAt: string
}

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchAuditLogs()
  }, [page])

  const fetchAuditLogs = async () => {
    try {
      setIsLoading(true)
      setError('')
      
      const response = await api.get(`/api/admin/audit-logs?page=${page}&limit=20`)
      setLogs(response.data.logs)
      setTotalPages(response.data.pagination.totalPages)
    } catch (err: any) {
      console.error('Error fetching audit logs:', err)
      setError(err.response?.data?.message || 'Không thể tải audit logs')
    } finally {
      setIsLoading(false)
    }
  }

  const getEventTypeLabel = (eventType: string) => {
    const labels: { [key: string]: string } = {
      'auth.login.success': 'Đăng nhập thành công',
      'auth.login.failed': 'Đăng nhập thất bại',
      'auth.register.success': 'Đăng ký thành công',
      'auth.logout': 'Đăng xuất',
      'password.change': 'Đổi mật khẩu',
      'password.reset': 'Reset mật khẩu',
      'account.locked': 'Tài khoản bị khóa',
    }
    return labels[eventType] || eventType
  }

  const getEventTypeColor = (eventType: string) => {
    if (eventType.includes('success')) return 'bg-green-100 text-green-800'
    if (eventType.includes('failed') || eventType.includes('locked')) return 'bg-red-100 text-red-800'
    return 'bg-blue-100 text-blue-800'
  }

  if (isLoading) {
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
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              Audit Logs
            </h1>
            <button
              onClick={fetchAuditLogs}
              className="btn-secondary"
            >
              Làm mới
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-6">
              {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sự kiện
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thời gian
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    IP Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User Agent
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {log.userEmail || 'N/A'}
                      </div>
                      {log.userId && (
                        <div className="text-xs text-gray-500">
                          ID: {log.userId.slice(0, 8)}...
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEventTypeColor(log.eventType)}`}>
                        {getEventTypeLabel(log.eventType)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(log.createdAt).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.ipAddress || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate" title={log.userAgent || undefined}>
                      {log.userAgent || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {logs.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Không có audit logs nào</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-700">
                Trang {page} / {totalPages}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Trước
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
