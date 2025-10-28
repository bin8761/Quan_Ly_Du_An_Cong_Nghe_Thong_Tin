import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Cart } from '../services/cartApi'
import { cartApi } from '../services/cartApi'
import LoadingSpinner from '../components/common/LoadingSpinner'

export default function CartPage() {
  const { isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
    } catch (err: any) {
      const errorMessage = err.message || 'Có lỗi xảy ra khi tải giỏ hàng'
      setError(`Lỗi: ${errorMessage}. Vui lòng kiểm tra backend đang chạy.`)
      console.error('Error fetching cart:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateQuantity = async (itemId: string, newQuantity: number, maxStock: number) => {
    if (newQuantity < 1) return
    
    // Check stock trước khi update
    if (newQuantity > maxStock) {
      alert(`Chỉ còn ${maxStock} sản phẩm trong kho`)
      return
    }

    try {
      const response = await cartApi.updateCartItem(itemId, newQuantity)
      if (response.success) {
        setCart(response.data)
      }
    } catch (err: any) {
      console.error('Error updating cart item:', err)
      const errorMessage = err.response?.data?.message || 'Có lỗi xảy ra khi cập nhật số lượng'
      alert(errorMessage)
    }
  }

  // Kiểm tra xem có sản phẩm nào out of stock không
  const hasOutOfStockItems = () => {
    if (!cart) return false
    return cart.items.some(item => item.quantity > item.product.stock || item.product.stock === 0)
  }

  // Kiểm tra xem sản phẩm có đủ stock không
  const isItemOutOfStock = (item: any) => {
    return item.quantity > item.product.stock || item.product.stock === 0
  }

  // Kiểm tra sản phẩm sắp hết hàng (còn < 10)
  const isItemLowStock = (item: any) => {
    return item.product.stock > 0 && item.product.stock < 10
  }

  const handleRemoveItem = async (itemId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?')) return

    try {
      const response = await cartApi.removeFromCart(itemId)
      if (response.success) {
        setCart(response.data)
      }
    } catch (err) {
      console.error('Error removing cart item:', err)
      alert('Có lỗi xảy ra khi xóa sản phẩm')
    }
  }

  const handleClearCart = async () => {
    if (!confirm('Bạn có chắc chắn muốn xóa tất cả sản phẩm khỏi giỏ hàng?')) return

    try {
      const response = await cartApi.clearCart()
      if (response.success) {
        setCart(response.data)
      }
    } catch (err) {
      console.error('Error clearing cart:', err)
      alert('Có lỗi xảy ra khi xóa giỏ hàng')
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
          <p className="text-gray-600 mb-4">Bạn cần đăng nhập để xem giỏ hàng</p>
          <Link to="/login" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">
            Đăng nhập
          </Link>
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

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Lỗi</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchCart}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
          >
            Thử lại
          </button>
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
              <Link to="/" className="flex items-center">
                <h1 className="text-xl font-bold">BeverageHub - Hệ Thống Bán Nước Giải Khát</h1>
              </Link>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link
                to="/"
                className="bg-white text-green-600 px-4 py-2 rounded-md font-medium hover:bg-gray-100"
              >
                Về trang chủ
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Giỏ hàng của bạn</h1>
        </div>

        {!cart || cart.items.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Giỏ hàng trống</h2>
            <p className="text-gray-600 mb-6">Bạn chưa có sản phẩm nào trong giỏ hàng</p>
            <Link
              to="/"
              className="bg-green-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-green-700"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Sản phẩm ({cart.items.length})
                    </h2>
                    <button
                      onClick={handleClearCart}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Xóa tất cả
                    </button>
                  </div>
                </div>
                
                <div className="divide-y divide-gray-200">
                  {cart.items.map((item) => {
                    const outOfStock = isItemOutOfStock(item)
                    const lowStock = isItemLowStock(item)
                    const availableStock = item.product.stock

                    return (
                      <div key={item.id} className={`p-6 ${outOfStock ? 'bg-red-50' : ''}`}>
                        <div className="flex items-center space-x-4">
                          <div className="flex-shrink-0">
                            <img
                              src={item.product.imageUrl || 'https://via.placeholder.com/80x80?text=No+Image'}
                              alt={item.product.name}
                              className={`w-20 h-20 object-cover rounded-lg ${outOfStock ? 'opacity-50' : ''}`}
                            />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-medium text-gray-900">
                              {item.product.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {item.product.brand}
                            </p>
                            <p className="text-lg font-semibold text-green-600">
                              {formatPrice(Number(item.product.price))}
                            </p>
                            
                            {/* Stock Status */}
                            <div className="mt-2">
                              {outOfStock ? (
                                <div className="flex items-center text-red-600 text-sm font-medium">
                                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                  </svg>
                                  {availableStock === 0 
                                    ? 'Hết hàng' 
                                    : `Chỉ còn ${availableStock} sản phẩm (bạn đặt ${item.quantity})`
                                  }
                                </div>
                              ) : lowStock ? (
                                <div className="flex items-center text-orange-600 text-sm font-medium">
                                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                  </svg>
                                  Chỉ còn {availableStock} sản phẩm
                                </div>
                              ) : (
                                <div className="flex items-center text-green-600 text-sm">
                                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                  Còn hàng ({availableStock} sản phẩm)
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleUpdateQuantity(item.id, item.quantity - 1, availableStock)}
                              disabled={item.quantity <= 1}
                              className={`w-8 h-8 rounded-full border flex items-center justify-center ${
                                item.quantity <= 1 
                                  ? 'border-gray-200 text-gray-300 cursor-not-allowed' 
                                  : 'border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => handleUpdateQuantity(item.id, item.quantity + 1, availableStock)}
                              disabled={item.quantity >= availableStock}
                              className={`w-8 h-8 rounded-full border flex items-center justify-center ${
                                item.quantity >= availableStock 
                                  ? 'border-gray-200 text-gray-300 cursor-not-allowed' 
                                  : 'border-gray-300 hover:bg-gray-50'
                              }`}
                              title={item.quantity >= availableStock ? `Chỉ còn ${availableStock} sản phẩm` : ''}
                            >
                              +
                            </button>
                          </div>
                          
                          <div className="text-right">
                            <p className="text-lg font-semibold text-gray-900">
                              {formatPrice(Number(item.product.price) * item.quantity)}
                            </p>
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-red-600 hover:text-red-800 text-sm mt-1"
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Tóm tắt đơn hàng</h2>
                
                {/* Warning nếu có sản phẩm out of stock */}
                {hasOutOfStockItems() && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                    <div className="flex items-start">
                      <svg className="w-5 h-5 text-red-600 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-red-800">
                          Một số sản phẩm không đủ số lượng
                        </p>
                        <p className="text-xs text-red-600 mt-1">
                          Vui lòng cập nhật số lượng hoặc xóa sản phẩm hết hàng
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tạm tính:</span>
                    <span className="font-medium">{formatPrice(calculateTotal())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phí vận chuyển:</span>
                    <span className="font-medium text-green-600">Miễn phí</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between">
                      <span className="text-lg font-semibold text-gray-900">Tổng cộng:</span>
                      <span className="text-lg font-semibold text-green-600">
                        {formatPrice(calculateTotal())}
                      </span>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => navigate('/checkout')}
                  disabled={hasOutOfStockItems()}
                  className={`w-full py-3 px-4 rounded-md font-semibold transition-colors ${
                    hasOutOfStockItems()
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                  title={hasOutOfStockItems() ? 'Vui lòng cập nhật giỏ hàng trước khi thanh toán' : ''}
                >
                  {hasOutOfStockItems() ? 'Không thể thanh toán' : 'Tiến hành thanh toán'}
                </button>
                
                <Link
                  to="/"
                  className="block w-full text-center text-gray-600 hover:text-gray-800 mt-3"
                >
                  Tiếp tục mua sắm
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
