import { Navigate } from 'react-router-dom'
import { ReactNode } from 'react'
import { useAuthStore } from '../../store/authStore'
import LoadingSpinner from '../common/LoadingSpinner'

interface ProtectedRouteProps {
  children: ReactNode
  requiredRole?: 'ADMIN' | 'CUSTOMER'
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuthStore()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
