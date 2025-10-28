import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

export default function AdminDashboard() {
  const { user } = useAuthStore()

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Dashboard Quản trị
          </h1>
          <p className="text-gray-600">
            Chào mừng, {user?.fullName}! Đây là bảng điều khiển quản trị hệ thống.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Quản lý Sản phẩm
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Thêm, sửa, xóa sản phẩm nước giải khát
            </p>
            <Link
              to="/dashboard/admin/products"
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200"
            >
              Quản lý Sản phẩm
            </Link>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Quản lý Đơn hàng
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Xem và quản lý đơn hàng từ khách hàng
            </p>
            <Link
              to="/dashboard/admin/orders"
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200"
            >
              Quản lý Đơn hàng
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Thông tin hệ thống
          </h2>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Phiên bản</dt>
              <dd className="text-sm text-gray-900">v1.0.0</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Môi trường</dt>
              <dd className="text-sm text-gray-900">Development</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Thời gian hoạt động</dt>
              <dd className="text-sm text-gray-900">24/7</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Trạng thái</dt>
              <dd className="text-sm text-green-600 font-medium">Hoạt động bình thường</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
