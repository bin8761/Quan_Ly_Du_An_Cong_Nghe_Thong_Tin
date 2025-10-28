import { Product, ProductCategoryLabels } from '../../types/product'

interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price)
  }

  const getCategoryLabel = (category: string) => {
    return ProductCategoryLabels[category as keyof typeof ProductCategoryLabels] || category
  }

  const isOutOfStock = product.stock === 0
  const isLowStock = product.stock > 0 && product.stock < 10
  const isVeryLowStock = product.stock > 0 && product.stock <= 3

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      <div className="relative">
        <img
          src={product.imageUrl || 'https://via.placeholder.com/300x300?text=No+Image'}
          alt={product.name}
          className={`w-full h-48 object-cover ${isOutOfStock ? 'opacity-50' : ''}`}
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="text-white font-semibold text-lg">Hết hàng</span>
          </div>
        )}
        {isVeryLowStock && (
          <div className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">
            Chỉ còn {product.stock}!
          </div>
        )}
        {isLowStock && !isVeryLowStock && (
          <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            Sắp hết
          </div>
        )}
      </div>
      
      <div className="p-4">
        <div className="mb-2">
          <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
            {getCategoryLabel(product.category)}
          </span>
        </div>
        
        <a href={`/product/${product.id}`} className="block">
          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-green-600 transition-colors">
            {product.name}
          </h3>
        </a>
        
        {product.brand && (
          <p className="text-sm text-gray-600 mb-2">
            Thương hiệu: {product.brand}
          </p>
        )}
        
        {product.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {product.description}
          </p>
        )}
        
        <div className="flex items-center justify-between mb-3">
          <span className="text-xl font-bold text-green-600">
            {formatPrice(product.price)}
          </span>
          <div className="text-right">
            {isOutOfStock ? (
              <span className="text-sm font-medium text-red-600">
                Hết hàng
              </span>
            ) : isVeryLowStock ? (
              <span className="text-sm font-medium text-red-600">
                Chỉ còn {product.stock}!
              </span>
            ) : isLowStock ? (
              <span className="text-sm font-medium text-orange-600">
                Còn {product.stock} SP
              </span>
            ) : (
              <span className="text-sm text-gray-500">
                Còn {product.stock} SP
              </span>
            )}
          </div>
        </div>
        
        <button
          onClick={() => onAddToCart?.(product)}
          disabled={product.stock === 0}
          className={`w-full py-2 px-4 rounded-md font-medium transition-colors duration-200 ${
            product.stock === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-green-600 text-white hover:bg-green-700'
          }`}
        >
          {product.stock === 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
        </button>
      </div>
    </div>
  )
}
