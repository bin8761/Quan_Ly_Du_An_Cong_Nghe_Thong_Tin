import { Product } from '../types/product'
import api from './authApi'

export interface CartItem {
  id: string
  cartId: string
  productId: string
  quantity: number
  createdAt: string
  updatedAt: string
  product: Product
}

export interface Cart {
  id: string
  userId: string
  createdAt: string
  updatedAt: string
  items: CartItem[]
}

export interface CartResponse {
  success: boolean
  data: Cart
  message?: string
}

class CartApiService {
  async getCart(): Promise<CartResponse> {
    const response = await api.get('/api/cart')
    return response.data
  }

  async addToCart(productId: string, quantity: number): Promise<CartResponse> {
    const response = await api.post('/api/cart/add', { productId, quantity })
    return response.data
  }

  async updateCartItem(itemId: string, quantity: number): Promise<CartResponse> {
    const response = await api.put(`/api/cart/items/${itemId}`, { quantity })
    return response.data
  }

  async removeFromCart(itemId: string): Promise<CartResponse> {
    const response = await api.delete(`/api/cart/items/${itemId}`)
    return response.data
  }

  async clearCart(): Promise<CartResponse> {
    const response = await api.delete('/api/cart/clear')
    return response.data
  }
}

export const cartApi = new CartApiService()
