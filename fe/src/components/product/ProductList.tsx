import { useState, useEffect } from 'react'
import { Product, ProductFilters } from '../../types/product'
import { productApi } from '../../services/productApi'
import ProductCard from './ProductCard'
import LoadingSpinner from '../common/LoadingSpinner'

interface ProductListProps {
  filters?: ProductFilters
  onAddToCart?: (product: Product) => void
}

export default function ProductList({ filters = {}, onAddToCart }: ProductListProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  })

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await productApi.getProducts({
        ...filters,
        page: pagination.page,
        limit: 12
      })
      
      if (response.success) {
        setProducts(response.data.products)
        setPagination({
          page: response.data.page,
          totalPages: response.data.totalPages,
          total: response.data.total
        })
      } else {
        setError('Không thể tải danh sách sản phẩm')
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi tải sản phẩm')
      console.error('Error fetching products:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [filters, pagination.page])

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }))
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={fetchProducts}
          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
        >
          Thử lại
        </button>
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Không tìm thấy sản phẩm nào</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-gray-600">
          Hiển thị {products.length} sản phẩm trong tổng số {pagination.total} sản phẩm
        </p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
      
      {pagination.totalPages > 1 && (
        <div className="flex justify-center mt-8">
          <div className="flex space-x-2">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-3 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Trước
            </button>
            
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3 py-2 border rounded-md ${
                  page === pagination.page
                    ? 'bg-green-600 text-white border-green-600'
                    : 'border-gray-300 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
            
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
              className="px-3 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Sau
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
