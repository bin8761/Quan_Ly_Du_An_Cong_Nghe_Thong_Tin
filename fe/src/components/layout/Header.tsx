import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { 
  ArrowRightOnRectangleIcon 
} from '@heroicons/react/24/outline'

export default function Header() {
  const { logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
          </div>

          {/* User menu */}
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
              <span className="hidden md:block">Đăng xuất</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
