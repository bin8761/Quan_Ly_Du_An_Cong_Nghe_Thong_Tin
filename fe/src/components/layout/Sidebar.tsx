import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { 
  HomeIcon,
  UserIcon,
  KeyIcon,
  ChartBarIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  ShoppingBagIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

export default function Sidebar() {
  const { user } = useAuthStore()
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  const customerMenuItems = [
    { name: 'Trang chủ', href: '/', icon: HomeIcon },
    { name: 'Thông tin cá nhân', href: '/dashboard/profile', icon: UserIcon },
    { name: 'Đơn hàng của tôi', href: '/dashboard/orders', icon: ShoppingBagIcon },
    { name: 'Đổi mật khẩu', href: '/dashboard/change-password', icon: KeyIcon },
  ]

  const adminMenuItems = [
    { name: 'Trang chủ', href: '/', icon: HomeIcon },
    { name: 'Dashboard', href: '/dashboard/admin', icon: ChartBarIcon },
    { name: 'Quản lý Users', href: '/dashboard/admin/users', icon: UsersIcon },
    { name: 'Audit Logs', href: '/dashboard/admin/audit-logs', icon: ClipboardDocumentListIcon },
  ]

  const menuItems = user?.role === 'ADMIN' ? adminMenuItems : customerMenuItems

  return (
    <div className="hidden md:flex md:w-64 md:flex-col">
      <div className="flex flex-col flex-grow pt-5 bg-white overflow-y-auto border-r border-gray-200">
        <div className="flex flex-col flex-grow">
          <nav className="flex-1 px-2 pb-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={clsx(
                    'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200',
                    isActive(item.href)
                      ? 'bg-primary-100 text-primary-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <Icon
                    className={clsx(
                      'mr-3 h-5 w-5 flex-shrink-0',
                      isActive(item.href)
                        ? 'text-primary-500'
                        : 'text-gray-400 group-hover:text-gray-500'
                    )}
                  />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
    </div>
  )
}
