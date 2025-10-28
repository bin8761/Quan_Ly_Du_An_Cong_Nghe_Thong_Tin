import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { orderApi, Order, OrderStatusLabels } from '../services/orderApi'
import LoadingSpinner from '../components/common/LoadingSpinner'
import OrderTrackingTimeline from '../components/order/OrderTrackingTimeline'
import toast from 'react-hot-toast'
import { 
  ArrowLeftIcon,
  TruckIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

interface TrackingData {
  order: any
  timeline: any[]
  estimatedDeliveryDate: string
  user: any
  items: any[]
}

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)
  const [tracking, setTracking] = useState<TrackingData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (orderId) {
      fetchOrderDetail()
      fetchTracking()
      
      // Auto-refresh mỗi 30 giây
      const interval = setInterval(() => {
        fetchTracking()
      }, 30000)
      
      return () => clearInterval(interval)
    }
  }, [orderId])

  const fetchOrderDetail = async () => {
    try {
      setLoading(true)
      const response = await orderApi.getOrderById(orderId!)
      setOrder(response.data)
    } catch (error: any) {
      console.error('Error fetching order:', error)
      toast.error(error.response?.data?.message || 'Không thể tải thông tin đơn hàng')
      // Redirect to orders page after 2 seconds
      setTimeout(() => navigate('/dashboard/orders'), 2000)
    } finally {
      setLoading(false)
    }
  }

  const fetchTracking = async () => {
    try {
      const response = await orderApi.getTracking(orderId!)
      setTracking(response.data)
    } catch (error: any) {
      console.error('Error fetching tracking:', error)
      // Don't show error toast for tracking updates to avoid spam
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'CONFIRMED':
        return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'PROCESSING':
        return 'bg-purple-100 text-purple-800 border-purple-300'
      case 'SHIPPED':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300'
      case 'DELIVERED':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <ClockIcon className="h-6 w-6" />
      case 'CONFIRMED':
        return <CheckCircleIcon className="h-6 w-6" />
      case 'PROCESSING':
        return <ClockIcon className="h-6 w-6" />
      case 'SHIPPED':
        return <TruckIcon className="h-6 w-6" />
      case 'DELIVERED':
        return <CheckCircleIcon className="h-6 w-6" />
      case 'CANCELLED':
        return <XCircleIcon className="h-6 w-6" />
      default:
        return <ClockIcon className="h-6 w-6" />
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Không tìm thấy đơn hàng</h1>
          <button
            onClick={() => navigate('/dashboard/orders')}
            className="btn-primary"
          >
            Quay lại danh sách đơn hàng
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard/orders')}
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Quay lại danh sách đơn hàng
        </button>

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Đơn hàng #{order.id.slice(0, 8)}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Đặt ngày {formatDate(order.createdAt)}
              </p>
            </div>
            <div className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-full border-2',
              getStatusColor(order.status)
            )}>
              {getStatusIcon(order.status)}
              <span className="font-semibold">
                {OrderStatusLabels[order.status]}
              </span>
            </div>
        </div>
      </div>

      {/* Order Tracking Timeline */}
      {tracking && tracking.timeline && (
        <div className="mb-6">
          <OrderTrackingTimeline 
            timeline={tracking.timeline}
          />
        </div>
      )}

      {/* Order Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Shipping Address */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Địa chỉ giao hàng
            </h2>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">
                <span className="font-medium text-gray-900">Người nhận:</span>{' '}
                {order.user.fullName}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium text-gray-900">Email:</span>{' '}
                {order.user.email}
              </p>
              {order.user.phone && (
                <p className="text-sm text-gray-600">
                  <span className="font-medium text-gray-900">SĐT:</span>{' '}
                  {order.user.phone}
                </p>
              )}
              <p className="text-sm text-gray-600">
                <span className="font-medium text-gray-900">Địa chỉ:</span>{' '}
                {order.shippingAddress}
              </p>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Thông tin đơn hàng
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Mã đơn hàng:</span>
                <span className="font-medium text-gray-900">#{order.id.slice(0, 8)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Ngày đặt:</span>
                <span className="font-medium text-gray-900">{formatDate(order.createdAt)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Trạng thái:</span>
                <span className={clsx(
                  'px-2 py-1 rounded text-xs font-medium',
                  getStatusColor(order.status).split(' ').slice(0, 2).join(' ')
                )}>
                  {OrderStatusLabels[order.status]}
                </span>
              </div>
              <div className="flex justify-between text-sm pt-3 border-t border-gray-200">
                <span className="text-gray-900 font-semibold">Tổng cộng:</span>
                <span className="text-primary-600 font-bold text-lg">
                  {formatCurrency(Number(order.totalAmount))}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Sản phẩm đã đặt ({order.items.length} sản phẩm)
          </h2>
          <div className="divide-y divide-gray-200">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-4">
                  {/* Product Image */}
                  <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200">
                    <img
                      src={item.product.imageUrl || '/placeholder.png'}
                      alt={item.product.name}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-medium text-gray-900 mb-1">
                      {item.product.name}
                    </h3>
                    <p className="text-sm text-gray-500 mb-2">
                      {item.product.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-600">
                        Đơn giá: <span className="font-medium text-gray-900">
                          {formatCurrency(Number(item.price))}
                        </span>
                      </span>
                      <span className="text-gray-600">
                        Số lượng: <span className="font-medium text-gray-900">
                          {item.quantity}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="text-right">
                    <p className="text-sm text-gray-500 mb-1">Thành tiền</p>
                    <p className="text-lg font-bold text-gray-900">
                      {formatCurrency(Number(item.price) * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Total */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex justify-end">
              <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tạm tính:</span>
                  <span className="font-medium text-gray-900">
                    {formatCurrency(Number(order.totalAmount))}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Phí vận chuyển:</span>
                  <span className="font-medium text-gray-900">Miễn phí</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-base font-semibold text-gray-900">Tổng cộng:</span>
                  <span className="text-xl font-bold text-primary-600">
                    {formatCurrency(Number(order.totalAmount))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Ghi chú
            </h2>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">
              {order.notes}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

