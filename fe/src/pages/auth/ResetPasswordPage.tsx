import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '../../store/authStore'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { LockClosedIcon, EyeIcon, EyeSlashIcon, CheckCircleIcon } from '@heroicons/react/24/outline'

const resetPasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .regex(/[a-z]/, 'Mật khẩu phải có ít nhất 1 chữ thường')
    .regex(/[A-Z]/, 'Mật khẩu phải có ít nhất 1 chữ hoa')
    .regex(/[0-9]/, 'Mật khẩu phải có ít nhất 1 số')
    .regex(/[^A-Za-z0-9]/, 'Mật khẩu phải có ít nhất 1 ký tự đặc biệt'),
  confirmPassword: z.string().min(1, 'Xác nhận mật khẩu là bắt buộc'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Mật khẩu xác nhận không khớp',
  path: ['confirmPassword'],
})

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>

export default function ResetPasswordPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { resetPassword } = useAuthStore()
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  })

  const password = watch('newPassword')

  const passwordStrength = {
    hasLength: password?.length >= 8,
    hasLower: /[a-z]/.test(password || ''),
    hasUpper: /[A-Z]/.test(password || ''),
    hasNumber: /[0-9]/.test(password || ''),
    hasSpecial: /[^A-Za-z0-9]/.test(password || ''),
  }

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      setError('Token không hợp lệ')
      return
    }

    setIsLoading(true)
    setError('')
    setSuccess(false)

    try {
      await resetPassword(token, data.newPassword, data.confirmPassword)
      setSuccess(true)
      
      setTimeout(() => {
        navigate('/login')
      }, 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt lại mật khẩu thất bại')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Illustration */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-green-400 via-green-500 to-green-600 p-12">
        <div className="max-w-md text-white space-y-8">
          <div className="relative">
            <div className="absolute inset-0 bg-white/10 rounded-3xl blur-3xl"></div>
            <div className="relative bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl">
              <div className="text-center space-y-4">
                <div className="text-6xl">🔑</div>
                <h3 className="text-3xl font-bold">Mật khẩu mới</h3>
                <p className="text-lg text-green-50">
                  Tạo mật khẩu mạnh để bảo vệ tài khoản của bạn
                </p>
              </div>
              
              <div className="mt-8 space-y-4">
                {[
                  { icon: '🔐', text: 'Sử dụng ít nhất 8 ký tự' },
                  { icon: '💪', text: 'Kết hợp chữ hoa, chữ thường' },
                  { icon: '🔢', text: 'Thêm số và ký tự đặc biệt' },
                  { icon: '✅', text: 'Tránh sử dụng mật khẩu cũ' },
                ].map((tip, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="flex-shrink-0 text-2xl">
                      {tip.icon}
                    </div>
                    <span className="text-green-50">{tip.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-center text-green-50">
            <p className="text-sm">
              Mật khẩu mạnh giúp bảo vệ tài khoản khỏi truy cập trái phép 🛡️
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-md w-full space-y-8">
          {/* Logo & Title */}
          <div className="text-center">
            <Link to="/" className="inline-flex items-center justify-center">
              <img 
                src="/logo.png" 
                alt="BeverageHub Logo" 
                className="h-48 w-48 object-contain"
              />
            </Link>
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              Đặt lại mật khẩu 🔐
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Tạo mật khẩu mới và mạnh cho tài khoản của bạn
            </p>
          </div>

          {/* Form */}
          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-md animate-shake">
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium">{error}</span>
                </div>
              </div>
            )}

            {success && (
              <div className="bg-green-50 border-l-4 border-green-500 text-green-700 px-4 py-3 rounded-md">
                <div className="flex items-center">
                  <CheckCircleIcon className="w-5 h-5 mr-2" />
                  <div>
                    <p className="font-medium">Đặt lại mật khẩu thành công!</p>
                    <p className="text-sm mt-1">Đang chuyển hướng đến trang đăng nhập...</p>
                  </div>
                </div>
              </div>
            )}

            {!success && (
              <>
                <div className="space-y-5">
                  {/* New Password Field */}
                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                      Mật khẩu mới <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <LockClosedIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        {...register('newPassword')}
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        className={`block w-full pl-10 pr-10 py-3 border ${
                          errors.newPassword ? 'border-red-300' : 'border-gray-300'
                        } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 placeholder-gray-400`}
                        placeholder="Nhập mật khẩu mới"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        {showPassword ? (
                          <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                    
                    {/* Password Strength Indicator */}
                    {password && (
                      <div className="mt-2 space-y-2">
                        <div className="text-xs font-medium text-gray-600">Độ mạnh mật khẩu:</div>
                        <div className="space-y-1">
                          {[
                            { check: passwordStrength.hasLength, label: 'Ít nhất 8 ký tự' },
                            { check: passwordStrength.hasLower, label: 'Có chữ thường (a-z)' },
                            { check: passwordStrength.hasUpper, label: 'Có chữ hoa (A-Z)' },
                            { check: passwordStrength.hasNumber, label: 'Có số (0-9)' },
                            { check: passwordStrength.hasSpecial, label: 'Có ký tự đặc biệt (!@#$...)' },
                          ].map((item, index) => (
                            <div key={index} className="flex items-center text-xs">
                              <div className={`w-4 h-4 rounded-full mr-2 flex items-center justify-center ${
                                item.check ? 'bg-green-500' : 'bg-gray-300'
                              }`}>
                                {item.check && (
                                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </div>
                              <span className={item.check ? 'text-green-600' : 'text-gray-500'}>
                                {item.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {errors.newPassword && (
                      <p className="mt-1 text-sm text-red-600">{errors.newPassword.message}</p>
                    )}
                  </div>

                  {/* Confirm Password Field */}
                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                      Xác nhận mật khẩu <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <LockClosedIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        {...register('confirmPassword')}
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        className={`block w-full pl-10 pr-10 py-3 border ${
                          errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                        } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 placeholder-gray-400`}
                        placeholder="Nhập mật khẩu mới"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        {showConfirmPassword ? (
                          <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transform transition duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
                  >
                    {isLoading ? (
                      <div className="flex items-center">
                        <LoadingSpinner size="sm" />
                        <span className="ml-2">Đang đặt lại...</span>
                      </div>
                    ) : (
                      <span className="flex items-center">
                        Đặt lại mật khẩu
                        <svg className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </span>
                    )}
                  </button>
                </div>
              </>
            )}

            {/* Back to Login */}
            <div className="text-center">
              <Link
                to="/login"
                className="font-medium text-green-600 hover:text-green-500 transition duration-200"
              >
                ← Quay lại đăng nhập
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
