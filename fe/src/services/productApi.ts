import { Product, ProductCategory } from '../types/product'
import api from './authApi'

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

export interface ProductListResponse {
  success: boolean
  data: {
    products: Product[]
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface ProductResponse {
  success: boolean
  data: Product
}

export interface CategoriesResponse {
  success: boolean
  data: ProductCategory[]
}

class ProductApiService {
  async getProducts(filters: ProductFilters = {}): Promise<ProductListResponse> {
    const response = await api.get('/api/products', { params: filters })
    return response.data
  }

  async getProductById(id: string): Promise<ProductResponse> {
    const response = await api.get(`/api/products/${id}`)
    return response.data
  }

  async getCategories(): Promise<CategoriesResponse> {
    const response = await api.get('/api/products/categories')
    return response.data
  }

  async createProduct(productData: Partial<Product>): Promise<ProductResponse> {
    const response = await api.post('/api/products', productData)
    return response.data
  }

  async updateProduct(id: string, productData: Partial<Product>): Promise<ProductResponse> {
    const response = await api.put(`/api/products/${id}`, productData)
    return response.data
  }

  async deleteProduct(id: string): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/api/products/${id}`)
    return response.data
  }
}

export const productApi = new ProductApiService()
