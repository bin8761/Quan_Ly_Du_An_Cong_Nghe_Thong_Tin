import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAuthStore } from '../../store/authStore'
import { profileApi } from '../../services/profileApi'

export default function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  })

  const onSubmit = async (data: any) => {
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await profileApi.updateProfile({
        fullName: data.fullName,
        phone: data.phone || null,
      })

      // Update user in auth store
      setUser(response.user)
      setSuccess('Cập nhật thông tin thành công!')
      setIsEditing(false)

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Cập nhật thông tin thất bại')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    reset()
    setIsEditing(false)
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              Thông tin cá nhân
            </h1>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="btn-primary"
              >
                Chỉnh sửa
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-4">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md mb-4">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-group">
                <label className="form-label">Họ và tên</label>
                <input
                  {...register('fullName', { required: 'Họ tên là bắt buộc' })}
                  type="text"
                  disabled={!isEditing}
                  className="input-field disabled:bg-gray-100"
                />
                {errors.fullName && (
                  <p className="form-error">{errors.fullName.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  {...register('email')}
                  type="email"
                  disabled={true}
                  className="input-field disabled:bg-gray-100"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Email không thể thay đổi
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">Số điện thoại</label>
                <input
                  {...register('phone')}
                  type="tel"
                  disabled={!isEditing}
                  className="input-field disabled:bg-gray-100"
                />
                {errors.phone && (
                  <p className="form-error">{errors.phone.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Vai trò</label>
                <input
                  type="text"
                  value={user?.role === 'ADMIN' ? 'Quản trị viên' : 'Khách hàng'}
                  disabled={true}
                  className="input-field disabled:bg-gray-100"
                />
              </div>
            </div>

            {isEditing && (
              <div className="flex space-x-4">
                <button 
                  type="submit" 
                  className="btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn-secondary"
                  disabled={isLoading}
                >
                  Hủy
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Thông tin tài khoản
          </h2>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Ngày tạo</dt>
              <dd className="text-sm text-gray-900">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Cập nhật lần cuối</dt>
              <dd className="text-sm text-gray-900">
                {user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString('vi-VN') : 'N/A'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
