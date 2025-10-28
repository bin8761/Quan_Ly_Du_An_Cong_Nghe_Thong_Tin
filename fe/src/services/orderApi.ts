import { Product } from '../types/product'
import api from './authApi'

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export const OrderStatusLabels: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: 'Chờ xác nhận',
  [OrderStatus.CONFIRMED]: 'Đã xác nhận',
  [OrderStatus.PROCESSING]: 'Đang xử lý',
  [OrderStatus.SHIPPED]: 'Đang giao hàng',
  [OrderStatus.DELIVERED]: 'Đã giao hàng',
  [OrderStatus.COMPLETED]: 'Giao hàng thành công',
  [OrderStatus.CANCELLED]: 'Đã hủy'
}

export interface OrderItem {
  id: string
  orderId: string
  productId: string
  quantity: number
  price: number
  createdAt: string
  product: Product
}

export interface Order {
  id: string
  userId: string
  status: OrderStatus
  totalAmount: number
  shippingAddress: string
  notes?: string
  createdAt: string
  updatedAt: string
  items: OrderItem[]
  user: {
    id: string
    email: string
    fullName: string
    phone: string | null
  }
}

export interface OrderListResponse {
  success: boolean
  data: {
    orders: Order[]
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface OrderResponse {
  success: boolean
  data: Order
  message?: string
}

export interface OrderFilters {
  page?: number
  limit?: number
  status?: OrderStatus
  sortBy?: 'createdAt' | 'totalAmount'
  sortOrder?: 'asc' | 'desc'
}

class OrderApiService {
  async createOrder(shippingAddress: string, notes?: string): Promise<OrderResponse> {
    const response = await api.post('/api/orders', { shippingAddress, notes })
    return response.data
  }

  async getOrders(filters: OrderFilters = {}): Promise<OrderListResponse> {
    const response = await api.get('/api/orders', { params: filters })
    return response.data
  }

  async getAllOrders(filters: OrderFilters = {}): Promise<OrderListResponse> {
    const response = await api.get('/api/orders/admin/all', { params: filters })
    return response.data
  }

  async getOrderById(orderId: string): Promise<OrderResponse> {
    const response = await api.get(`/api/orders/${orderId}`)
    return response.data
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<OrderResponse> {
    const response = await api.put(`/api/orders/admin/${orderId}/status`, { status })
    return response.data
  }

  async cancelOrder(orderId: string, reason: string, notes?: string): Promise<OrderResponse> {
    const response = await api.post(`/api/orders/${orderId}/cancel`, { reason, notes })
    return response.data
  }

  async confirmDelivery(orderId: string): Promise<OrderResponse> {
    const response = await api.post(`/api/orders/${orderId}/confirm-delivery`)
    return response.data
  }

  async getTracking(orderId: string): Promise<any> {
    const response = await api.get(`/api/orders/${orderId}/tracking`)
    return response.data
  }
}

export const orderApi = new OrderApiService()
