import { useState } from 'react'
import { ProductCategory, ProductCategoryLabels } from '../../types/product'

interface ProductFiltersProps {
  onFiltersChange: (filters: {
    category?: ProductCategory
    search?: string
    minPrice?: number
    maxPrice?: number
    sortBy?: 'name' | 'price' | 'createdAt'
    sortOrder?: 'asc' | 'desc'
  }) => void
}

export default function ProductFilters({ onFiltersChange }: ProductFiltersProps) {
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  })

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    
    // Convert to proper types for API
    const apiFilters: any = {}
    
    if (newFilters.category) {
      apiFilters.category = newFilters.category as ProductCategory
    }
    
    if (newFilters.search) {
      apiFilters.search = newFilters.search
    }
    
    if (newFilters.minPrice) {
      apiFilters.minPrice = parseFloat(newFilters.minPrice)
    }
    
    if (newFilters.maxPrice) {
      apiFilters.maxPrice = parseFloat(newFilters.maxPrice)
    }
    
    apiFilters.sortBy = newFilters.sortBy as 'name' | 'price' | 'createdAt'
    apiFilters.sortOrder = newFilters.sortOrder as 'asc' | 'desc'
    
    onFiltersChange(apiFilters)
  }

  const clearFilters = () => {
    const clearedFilters = {
      category: '',
      search: '',
      minPrice: '',
      maxPrice: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    }
    setFilters(clearedFilters)
    onFiltersChange({})
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Bộ lọc sản phẩm</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {/* Tìm kiếm */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tìm kiếm
          </label>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            placeholder="Nhập tên sản phẩm..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {/* Danh mục */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Danh mục
          </label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">Tất cả danh mục</option>
            {Object.entries(ProductCategoryLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Giá tối thiểu */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Giá tối thiểu (VNĐ)
          </label>
          <input
            type="number"
            value={filters.minPrice}
            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {/* Giá tối đa */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Giá tối đa (VNĐ)
          </label>
          <input
            type="number"
            value={filters.maxPrice}
            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
            placeholder="1000000"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {/* Sắp xếp */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sắp xếp
          </label>
          <select
            value={`${filters.sortBy}-${filters.sortOrder}`}
            onChange={(e) => {
              console.log('[ProductFilters] User selected:', e.target.value)
              const [sortBy, sortOrder] = e.target.value.split('-')
              handleFilterChange('sortBy', sortBy)
              handleFilterChange('sortOrder', sortOrder)
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="createdAt-desc">Mới nhất</option>
            <option value="createdAt-asc">Cũ nhất</option>
            <option value="name-asc">Tên A-Z</option>
            <option value="name-desc">Tên Z-A</option>
            <option value="price-asc">Giá thấp → cao</option>
            <option value="price-desc">Giá cao → thấp</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          onClick={clearFilters}
          className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Xóa bộ lọc
        </button>
      </div>
    </div>
  )
}
