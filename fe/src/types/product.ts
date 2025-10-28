export enum ProductCategory {
  SOFT_DRINK = 'SOFT_DRINK',
  ENERGY_DRINK = 'ENERGY_DRINK',
  JUICE = 'JUICE',
  WATER = 'WATER',
  TEA = 'TEA',
  COFFEE = 'COFFEE',
  SPORTS_DRINK = 'SPORTS_DRINK',
  OTHER = 'OTHER'
}

export interface Product {
  id: string
  name: string
  description?: string
  price: number
  category: ProductCategory
  brand?: string
  imageUrl?: string
  stock: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ProductFilters {
  page?: number
  limit?: number
  category?: ProductCategory
  search?: string
  minPrice?: number
  maxPrice?: number
  sortBy?: 'name' | 'price' | 'createdAt'
  sortOrder?: 'asc' | 'desc'
}

export const ProductCategoryLabels: Record<ProductCategory, string> = {
  [ProductCategory.SOFT_DRINK]: 'Nước ngọt',
  [ProductCategory.ENERGY_DRINK]: 'Nước tăng lực',
  [ProductCategory.JUICE]: 'Nước ép',
  [ProductCategory.WATER]: 'Nước suối',
  [ProductCategory.TEA]: 'Trà',
  [ProductCategory.COFFEE]: 'Cà phê',
  [ProductCategory.SPORTS_DRINK]: 'Nước thể thao',
  [ProductCategory.OTHER]: 'Khác'
}
