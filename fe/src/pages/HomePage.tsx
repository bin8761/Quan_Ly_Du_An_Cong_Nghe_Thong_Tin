import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Product, ProductFilters as ProductFiltersType, ProductCategory } from '../types/product'
import { cartApi } from '../services/cartApi'
import ProductList from '../components/product/ProductList'
import ProductFilters from '../components/product/ProductFilters'

export default function HomePage() {
  const { user, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  const [filters, setFilters] = useState<ProductFiltersType>({})

  const handleAddToCart = async (product: Product) => {
    if (!isAuthenticated) {
      // Redirect to login if not authenticated
      navigate('/login')
      return
    }
    
    // Check stock trước khi thêm vào giỏ
    if (product.stock === 0) {
      alert(`❌ Sản phẩm "${product.name}" đã hết hàng!`)
      return
    }
    
    if (product.stock < 1) {
      alert(`❌ Sản phẩm "${product.name}" không đủ số lượng!`)
      return
    }
    
    try {
      const response = await cartApi.addToCart(product.id, 1)
      if (response.success) {
        alert(`✅ Đã thêm "${product.name}" vào giỏ hàng!`)
      } else {
        alert('Có lỗi xảy ra khi thêm sản phẩm vào giỏ hàng')
      }
    } catch (err: any) {
      console.error('Error adding to cart:', err)
      const errorMessage = err.response?.data?.message || err.message || 'Có lỗi xảy ra'
      
      // Xử lý lỗi hết hàng từ backend
      if (errorMessage.includes('còn') || errorMessage.includes('hết')) {
        alert(`❌ ${errorMessage}`)
      } else {
        alert(`Có lỗi xảy ra khi thêm sản phẩm vào giỏ hàng: ${errorMessage}`)
      }
    }
  }

  const handleFiltersChange = (newFilters: ProductFiltersType) => {
    setFilters(newFilters)
  }

  const handleCategoryClick = (category: ProductCategory | null) => {
    setFilters({
      ...filters,
      category: category || undefined
    })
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
              {isAuthenticated ? (
                <div className="flex items-center space-x-3">
                  <span className="text-sm">Xin chào, {user?.fullName}</span>
                  
                  {/* Chỉ hiện Giỏ hàng và Tài khoản cho CUSTOMER */}
                  {user?.role === 'CUSTOMER' && (
                    <>
                      {/* Giỏ hàng */}
                      <Link
                        to="/cart"
                        className="bg-white text-green-600 px-4 py-2 rounded-md font-medium hover:bg-gray-100 flex items-center"
                      >
                        🛒 Giỏ hàng
                      </Link>
                      
                      {/* Tài khoản */}
                      <Link
                        to="/dashboard/profile"
                        className="bg-white text-green-600 px-4 py-2 rounded-md font-medium hover:bg-gray-100"
                      >
                        👤 Tài khoản
                      </Link>
                    </>
                  )}
                  
                  {/* Admin (chỉ hiện với ADMIN) */}
                  {user?.role === 'ADMIN' && (
                    <Link
                      to="/dashboard/admin"
                      className="bg-yellow-500 text-white px-4 py-2 rounded-md font-medium hover:bg-yellow-600"
                    >
                      ⚙️ Admin
                    </Link>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link
                    to="/login"
                    className="bg-white text-green-600 px-4 py-2 rounded-md font-medium hover:bg-gray-100"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    className="bg-yellow-500 text-white px-4 py-2 rounded-md font-medium hover:bg-yellow-600"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Logo Banner */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 mb-8 text-white">
          <div className="flex flex-col items-center justify-center space-y-4">
            <img 
              src="/logo.png" 
              alt="BeverageHub Logo" 
              className="h-48 w-5/6 md:h-64 object-contain drop-shadow-2xl"
            />
            <div className="text-center">
              <h2 className="text-2xl md:text-3xl font-semibold mb-4">Nước Giải Khát Tươi Mát</h2>
              <p className="text-lg md:text-xl">Khám phá bộ sưu tập nước giải khát đa dạng với giá cả hợp lý</p>
            </div>
          </div>
        </div>

        {/* Category Navigation */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">DANH MỤC SẢN PHẨM</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {/* Nút "Tất cả" */}
            <button
              onClick={() => handleCategoryClick(null)}
              className={`p-4 rounded-lg text-center transition-all ${
                !filters.category
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:shadow-md'
              }`}
            >
              <div className="text-2xl mb-2">🎯</div>
              <div className="text-sm font-medium">Tất cả</div>
            </button>

            {[
              { name: 'Nước ngọt', icon: '🥤', color: 'bg-red-100 text-red-600', category: ProductCategory.SOFT_DRINK },
              { name: 'Nước tăng lực', icon: '⚡', color: 'bg-yellow-100 text-yellow-600', category: ProductCategory.ENERGY_DRINK },
              { name: 'Nước ép', icon: '🍊', color: 'bg-orange-100 text-orange-600', category: ProductCategory.JUICE },
              { name: 'Nước suối', icon: '💧', color: 'bg-blue-100 text-blue-600', category: ProductCategory.WATER },
              { name: 'Trà', icon: '🍵', color: 'bg-green-100 text-green-600', category: ProductCategory.TEA },
              { name: 'Cà phê', icon: '☕', color: 'bg-amber-100 text-amber-600', category: ProductCategory.COFFEE },
              { name: 'Nước thể thao', icon: '🏃', color: 'bg-purple-100 text-purple-600', category: ProductCategory.SPORTS_DRINK }
            ].map((cat, index) => (
              <button
                key={index}
                onClick={() => handleCategoryClick(cat.category)}
                className={`p-4 rounded-lg text-center transition-all ${
                  filters.category === cat.category
                    ? 'ring-4 ring-green-500 shadow-lg transform scale-105'
                    : 'hover:shadow-md'
                } ${cat.color}`}
              >
                <div className="text-2xl mb-2">{cat.icon}</div>
                <div className="text-sm font-medium">{cat.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Product Filters */}
        <ProductFilters onFiltersChange={handleFiltersChange} />

        {/* Product List */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Sản phẩm nổi bật</h3>
          <ProductList filters={filters} onAddToCart={handleAddToCart} />
        </div>

        {/* Promotional Banner */}
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg p-8 text-white text-center">
          <h3 className="text-3xl font-bold mb-4">GIÁ SỐC CUỐI TUẦN</h3>
          <p className="text-xl">Giảm giá lên đến 50% cho tất cả sản phẩm</p>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h4 className="text-lg font-semibold mb-4">BeverageHub</h4>
              <p className="text-gray-400">Hệ thống bán nước giải khát hàng đầu Việt Nam</p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Sản phẩm</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Nước ngọt</li>
                <li>Nước tăng lực</li>
                <li>Nước ép</li>
                <li>Nước suối</li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Hỗ trợ</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Liên hệ</li>
                <li>Hướng dẫn mua hàng</li>
                <li>Chính sách đổi trả</li>
                <li>FAQ</li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Theo dõi chúng tôi</h4>
              <div className="flex space-x-4">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-sm">f</span>
                </div>
                <div className="w-8 h-8 bg-pink-600 rounded-full flex items-center justify-center">
                  <span className="text-sm">i</span>
                </div>
                <div className="w-8 h-8 bg-blue-400 rounded-full flex items-center justify-center">
                  <span className="text-sm">t</span>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 BeverageHub. Tất cả quyền được bảo lưu.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
