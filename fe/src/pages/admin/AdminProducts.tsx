import { useState, useEffect, useCallback } from 'react'
import { Product, ProductCategory, ProductCategoryLabels } from '../../types/product'
import { productApi } from '../../services/productApi'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory | ''>('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc'>('newest')
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: ProductCategory.SOFT_DRINK,
    brand: '',
    imageUrl: '',
    stock: '',
    isActive: true
  })
  
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    if (products.length > 0) {
      applyFilters()
    }
  }, [products, searchTerm, categoryFilter, minPrice, maxPrice, sortBy])

  const fetchProducts = async () => {
    try {
      setIsLoading(true)
      setError('')
      const response = await productApi.getProducts({ limit: 100 })
      if (response.success) {
        setProducts(response.data.products)
      } else {
        setError('Không thể tải danh sách sản phẩm')
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi tải sản phẩm')
      console.error('Error fetching products:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const normalizeText = useCallback((text: string) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
  }, [])

  const applyFilters = () => {
    console.log('[applyFilters] Called with sortBy:', sortBy)
    let filtered = [...products]

    // Search filter - tìm kiếm không phân biệt dấu
    if (searchTerm.trim()) {
      const normalizedSearch = normalizeText(searchTerm)
      filtered = filtered.filter(product => {
        const productName = normalizeText(product.name)
        const productBrand = product.brand ? normalizeText(product.brand) : ''
        return productName.includes(normalizedSearch) || productBrand.includes(normalizedSearch)
      })
    }

    // Category filter
    if (categoryFilter) {
      filtered = filtered.filter(product => product.category === categoryFilter)
    }

    // Price filter
    if (minPrice && minPrice !== '') {
      filtered = filtered.filter(product => Number(product.price) >= Number(minPrice))
    }
    if (maxPrice && maxPrice !== '') {
      filtered = filtered.filter(product => Number(product.price) <= Number(maxPrice))
    }

    // Sort
    try {
      switch (sortBy) {
        case 'name-asc':
          // Sort A-Z with Vietnamese locale support
          filtered.sort((a, b) => {
            if (!a.name || !b.name) return 0
            const nameA = normalizeText(a.name)
            const nameB = normalizeText(b.name)
            return nameA.localeCompare(nameB)
          })
          console.log(`[Sort] Sorted by name A-Z. First 3:`, filtered.slice(0, 3).map(p => p.name))
          break
        case 'name-desc':
          // Sort Z-A with Vietnamese locale support
          filtered.sort((a, b) => {
            if (!a.name || !b.name) return 0
            const nameA = normalizeText(a.name)
            const nameB = normalizeText(b.name)
            return nameB.localeCompare(nameA)
          })
          console.log(`[Sort] Sorted by name Z-A. First 3:`, filtered.slice(0, 3).map(p => p.name))
          break
        case 'price-asc':
          // Sort by price ascending (low to high)
          filtered.sort((a, b) => {
            const priceA = Number(a.price) || 0
            const priceB = Number(b.price) || 0
            return priceA - priceB
          })
          console.log(`[Sort] Sorted by price (low-high). First 3:`, filtered.slice(0, 3).map(p => `${p.name}: ${p.price}đ`))
          break
        case 'price-desc':
          // Sort by price descending (high to low)
          filtered.sort((a, b) => {
            const priceA = Number(a.price) || 0
            const priceB = Number(b.price) || 0
            return priceB - priceA
          })
          console.log(`[Sort] Sorted by price (high-low). First 3:`, filtered.slice(0, 3).map(p => `${p.name}: ${p.price}đ`))
          break
        case 'oldest':
          // Sort by oldest first (ascending by createdAt)
          filtered.sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime()
            const dateB = new Date(b.createdAt).getTime()
            return dateA - dateB
          })
          console.log(`[Sort] Sorted by oldest. First 3:`, filtered.slice(0, 3).map(p => p.name))
          break
        case 'newest':
        default:
          // Sort by newest first (descending by createdAt)
          filtered.sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime()
            const dateB = new Date(b.createdAt).getTime()
            return dateB - dateA
          })
          console.log(`[Sort] Sorted by newest. First 3:`, filtered.slice(0, 3).map(p => p.name))
          break
      }
    } catch (error) {
      console.error('[Sort] Error sorting products:', error)
    }

    console.log(`[Filter] Search: "${searchTerm}", Category: "${categoryFilter}", SortBy: "${sortBy}", Products: ${filtered.length}/${products.length}`)
    setFilteredProducts(filtered)
  }

  const clearFilters = () => {
    setSearchTerm('')
    setCategoryFilter('')
    setMinPrice('')
    setMaxPrice('')
    setSortBy('newest')
  }

  // Debug: Log current sort value
  useEffect(() => {
    console.log(`[Sort] Current sortBy: "${sortBy}"`)
  }, [sortBy])

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required fields
    if (!formData.name.trim()) {
      alert('❌ Vui lòng nhập tên sản phẩm!')
      return
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      alert('❌ Vui lòng nhập giá sản phẩm hợp lệ!')
      return
    }
    if (!formData.brand || !formData.brand.trim()) {
      alert('❌ Vui lòng nhập thương hiệu sản phẩm!')
      return
    }
    if (!formData.imageUrl || !formData.imageUrl.trim()) {
      alert('❌ Vui lòng upload hình ảnh sản phẩm!')
      return
    }
    if (!formData.stock || parseInt(formData.stock) < 0) {
      alert('❌ Vui lòng nhập số lượng tồn kho hợp lệ!')
      return
    }
    
    try {
      const productData = {
        name: formData.name,
        description: formData.description || undefined,
        price: parseFloat(formData.price),
        category: formData.category,
        brand: formData.brand,
        imageUrl: formData.imageUrl,
        stock: parseInt(formData.stock)
      }

      const response = await productApi.createProduct(productData)
      if (response.success) {
        setShowCreateModal(false)
        resetForm()
        fetchProducts()
        alert('Tạo sản phẩm thành công!')
      } else {
        alert('Tạo sản phẩm thất bại!')
      }
    } catch (err) {
      console.error('Error creating product:', err)
      alert('Có lỗi xảy ra khi tạo sản phẩm')
    }
  }

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProduct) return

    try {
      const productData = {
        name: formData.name,
        description: formData.description || undefined,
        price: parseFloat(formData.price),
        category: formData.category,
        brand: formData.brand || undefined,
        imageUrl: formData.imageUrl || undefined,
        stock: parseInt(formData.stock) || 0,
        isActive: formData.isActive
      }

      const response = await productApi.updateProduct(editingProduct.id, productData)
      if (response.success) {
        setShowEditModal(false)
        setEditingProduct(null)
        resetForm()
        fetchProducts()
        alert('Cập nhật sản phẩm thành công!')
      } else {
        alert('Cập nhật sản phẩm thất bại!')
      }
    } catch (err) {
      console.error('Error updating product:', err)
      alert('Có lỗi xảy ra khi cập nhật sản phẩm')
    }
  }

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) return

    try {
      const response = await productApi.deleteProduct(productId)
      if (response.success) {
        fetchProducts()
        alert('Xóa sản phẩm thành công!')
      } else {
        alert('Xóa sản phẩm thất bại!')
      }
    } catch (err) {
      console.error('Error deleting product:', err)
      alert('Có lỗi xảy ra khi xóa sản phẩm')
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file hình ảnh')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File quá lớn. Kích thước tối đa là 5MB')
      return
    }

    try {
      setUploadingImage(true)
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)

      // Upload to server
      const response = await productApi.uploadImage(file)
      
      if (response.success) {
        // Update form with the uploaded image URL
        const fullImageUrl = `http://localhost:3000${response.data.imageUrl}`
        setFormData({ ...formData, imageUrl: fullImageUrl })
        alert('Tải ảnh lên thành công!')
      } else {
        alert('Tải ảnh lên thất bại!')
        setImagePreview(null)
      }
    } catch (err) {
      console.error('Error uploading image:', err)
      alert('Có lỗi xảy ra khi tải ảnh lên')
      setImagePreview(null)
    } finally {
      setUploadingImage(false)
    }
  }

  const openEditModal = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      category: product.category,
      brand: product.brand || '',
      imageUrl: product.imageUrl || '',
      stock: product.stock.toString(),
      isActive: product.isActive
    })
    setImagePreview(product.imageUrl || null)
    setShowEditModal(true)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: ProductCategory.SOFT_DRINK,
      brand: '',
      imageUrl: '',
      stock: '',
      isActive: true
    })
    setImagePreview(null)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              Quản lý Sản phẩm
            </h1>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
            >
              Thêm sản phẩm
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-6">
              {error}
            </div>
          )}

          {/* Filter Section */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Bộ lọc sản phẩm</h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {/* Search */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Tìm kiếm</label>
                <input
                  type="text"
                  placeholder="Nhập tên sản phẩm..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Danh mục</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as ProductCategory | '')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Tất cả danh mục</option>
                  {Object.entries(ProductCategoryLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              {/* Min Price */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Giá tối thiểu</label>
                <input
                  type="number"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Max Price */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Giá tối đa</label>
                <input
                  type="number"
                  placeholder="1000000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Sort */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Sắp xếp</label>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    console.log('[Sort] User selected:', e.target.value)
                    setSortBy(e.target.value as any)
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="oldest">Cũ nhất</option>
                  <option value="name-asc">Tên A-Z</option>
                  <option value="name-desc">Tên Z-A</option>
                  <option value="price-asc">Giá thấp → cao</option>
                  <option value="price-desc">Giá cao → thấp</option>
                </select>
              </div>
            </div>

            <div className="mt-3 flex justify-between items-center">
              <div className="text-sm text-gray-600">
                Hiển thị {filteredProducts.length} / {products.length} sản phẩm
              </div>
              <button
                onClick={clearFilters}
                className="text-sm text-gray-600 hover:text-gray-900 underline"
              >
                Xóa bộ lọc
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sản phẩm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Danh mục
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Giá
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tồn kho
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="text-gray-500">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">Không tìm thấy sản phẩm</h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {searchTerm || categoryFilter || minPrice || maxPrice 
                            ? 'Thử thay đổi bộ lọc hoặc tìm kiếm với từ khóa khác'
                            : 'Chưa có sản phẩm nào trong hệ thống'}
                        </p>
                        {(searchTerm || categoryFilter || minPrice || maxPrice) && (
                          <button
                            onClick={clearFilters}
                            className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                          >
                            Xóa bộ lọc
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-12 w-12">
                          <img
                            className="h-12 w-12 rounded-lg object-cover"
                            src={product.imageUrl || 'https://via.placeholder.com/48x48?text=No+Image'}
                            alt={product.name}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.src = 'https://via.placeholder.com/48x48/CCCCCC/666666?text=No+Image'
                            }}
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {product.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {product.brand}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {ProductCategoryLabels[product.category]}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.stock}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        product.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {product.isActive ? 'Hoạt động' : 'Tạm dừng'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => openEditModal(product)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create Product Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Thêm sản phẩm mới</h3>
              <form onSubmit={handleCreateProduct}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Tên sản phẩm <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Nhập tên sản phẩm"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Mô tả (Tùy chọn)</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Nhập mô tả sản phẩm (không bắt buộc)"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Giá (VNĐ) <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="1000"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      placeholder="Ví dụ: 15000"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Danh mục <span className="text-red-500">*</span></label>
                    <select
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value as ProductCategory})}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      {Object.entries(ProductCategoryLabels).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Thương hiệu <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.brand}
                      onChange={(e) => setFormData({...formData, brand: e.target.value})}
                      placeholder="Ví dụ: Coca Cola, Pepsi..."
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Hình ảnh sản phẩm <span className="text-red-500">*</span></label>
                    
                    {/* Image Preview */}
                    {imagePreview && (
                      <div className="mb-3">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="h-32 w-32 object-cover rounded-md border border-gray-300"
                        />
                      </div>
                    )}
                    
                    {/* Upload Button */}
                    <div className="flex items-center gap-2">
                      <label className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploadingImage}
                          className="hidden"
                        />
                        <div className="cursor-pointer px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 text-center">
                          {uploadingImage ? 'Đang tải lên...' : 'Chọn ảnh từ máy tính'}
                        </div>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Số lượng tồn kho <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({...formData, stock: e.target.value})}
                      placeholder="Ví dụ: 100"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false)
                      resetForm()
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={uploadingImage}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploadingImage ? 'Đang tải ảnh...' : 'Tạo sản phẩm'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Sửa sản phẩm</h3>
              <form onSubmit={handleUpdateProduct}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Tên sản phẩm</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Mô tả</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Giá (VNĐ)</label>
                    <input
                      type="number"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Danh mục</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value as ProductCategory})}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      {Object.entries(ProductCategoryLabels).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Thương hiệu</label>
                    <input
                      type="text"
                      value={formData.brand}
                      onChange={(e) => setFormData({...formData, brand: e.target.value})}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Hình ảnh sản phẩm</label>
                    
                    {/* Image Preview */}
                    {imagePreview && (
                      <div className="mb-3">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="h-32 w-32 object-cover rounded-md border border-gray-300"
                        />
                      </div>
                    )}
                    
                    {/* Upload Button */}
                    <div className="flex items-center gap-2">
                      <label className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploadingImage}
                          className="hidden"
                        />
                        <div className="cursor-pointer px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 text-center">
                          {uploadingImage ? 'Đang tải lên...' : 'Chọn ảnh từ máy tính'}
                        </div>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Số lượng tồn kho</label>
                    <input
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({...formData, stock: e.target.value})}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Sản phẩm hoạt động</span>
                    </label>
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false)
                      setEditingProduct(null)
                      resetForm()
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Cập nhật
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
