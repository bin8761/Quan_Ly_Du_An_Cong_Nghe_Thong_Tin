import { useState, useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import { Cart } from '../services/cartApi'
import { cartApi } from '../services/cartApi'
import { orderApi } from '../services/orderApi'
import LoadingSpinner from '../components/common/LoadingSpinner'

export default function CheckoutPage() {
  const { isAuthenticated } = useAuthStore()
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    shippingAddress: '',
    notes: ''
  })

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart()
    } else {
      setLoading(false)
    }
  }, [isAuthenticated])

  const fetchCart = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await cartApi.getCart()
      if (response.success) {
        setCart(response.data)
      } else {
        setError('Không thể tải giỏ hàng')
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi tải giỏ hàng')
      console.error('Error fetching cart:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.shippingAddress.trim()) {
      alert('Vui lòng nhập địa chỉ giao hàng')
      return
    }

    try {
      setSubmitting(true)
      const response = await orderApi.createOrder(
        formData.shippingAddress,
        formData.notes || undefined
      )
      
      if (response.success) {
        alert('Đặt hàng thành công! Cảm ơn bạn đã mua hàng.')
        // Redirect to home page after successful order
        window.location.href = '/'
      } else {
        alert('Đặt hàng thất bại!')
      }
    } catch (err: any) {
      console.error('Error creating order:', err)
      
      // Xử lý lỗi hết hàng
      const errorMessage = err.response?.data?.message || err.message
      
      if (errorMessage && errorMessage.includes('còn')) {
        // Lỗi về stock
        alert(`❌ Không thể đặt hàng:\n\n${errorMessage}\n\nVui lòng quay lại giỏ hàng và cập nhật số lượng.`)
        // Redirect về cart để khách sửa
        window.location.href = '/cart'
      } else if (errorMessage && errorMessage.includes('trống')) {
        alert('Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi đặt hàng.')
        window.location.href = '/'
      } else {
        alert(`Có lỗi xảy ra khi đặt hàng: ${errorMessage}`)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price)
  }

  const calculateTotal = () => {
    if (!cart) return 0
    return cart.items.reduce((total, item) => {
      return total + (Number(item.product.price) * item.quantity)
    }, 0)
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Vui lòng đăng nhập</h1>
          <p className="text-gray-600 mb-4">Bạn cần đăng nhập để đặt hàng</p>
          <a href="/login" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">
            Đăng nhập
          </a>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Giỏ hàng trống</h1>
          <p className="text-gray-600 mb-4">Bạn cần có sản phẩm trong giỏ hàng để đặt hàng</p>
          <a href="/" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">
            Tiếp tục mua sắm
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-green-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <a href="/" className="flex items-center">
                <h1 className="text-xl font-bold">BeverageHub - Hệ Thống Bán Nước Giải Khát</h1>
              </a>
            </div>
            
            <div className="flex items-center space-x-4">
              <a
                href="/cart"
                className="bg-white text-green-600 px-4 py-2 rounded-md font-medium hover:bg-gray-100"
              >
                Giỏ hàng
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Thanh toán</h1>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Thông tin giao hàng</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Địa chỉ giao hàng *
                  </label>
                  <textarea
                    value={formData.shippingAddress}
                    onChange={(e) => setFormData({...formData, shippingAddress: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    rows={4}
                    placeholder="Nhập địa chỉ giao hàng chi tiết..."
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ghi chú (tùy chọn)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    rows={3}
                    placeholder="Ghi chú thêm cho đơn hàng..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Đơn hàng của bạn</h2>
              
              <div className="space-y-4 mb-6">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3">
                    <img
                      src={item.product.imageUrl || 'https://via.placeholder.com/50x50?text=No+Image'}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {item.product.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {item.quantity} x {formatPrice(Number(item.product.price))}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      {formatPrice(Number(item.product.price) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              
              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tạm tính:</span>
                  <span className="font-medium">{formatPrice(calculateTotal())}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Phí vận chuyển:</span>
                  <span className="font-medium text-green-600">Miễn phí</span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Tổng cộng:</span>
                    <span className="text-lg font-semibold text-green-600">
                      {formatPrice(calculateTotal())}
                    </span>
                  </div>
                </div>
              </div>
              
              <button
                type="submit"
                disabled={submitting}
                className={`w-full mt-6 py-3 px-4 rounded-md font-semibold ${
                  submitting
                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {submitting ? 'Đang xử lý...' : 'Đặt hàng'}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  )
}
