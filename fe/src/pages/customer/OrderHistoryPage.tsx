import { useState, useEffect, Fragment } from 'react'
import { Link } from 'react-router-dom'
import { orderApi, Order, OrderStatus, OrderStatusLabels, OrderFilters } from '../../services/orderApi'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { 
  ShoppingBagIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FunnelIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'
import { Dialog, Transition } from '@headlessui/react'

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [statusFilter, setStatusFilter] = useState<OrderStatus | undefined>(undefined)
  
  // Cancel order state
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelNotes, setCancelNotes] = useState('')
  const [cancelling, setCancelling] = useState(false)

  const limit = 10

  const cancelReasons = [
    'Đặt nhầm sản phẩm',
    'Đặt nhầm số lượng',
    'Đổi ý không mua',
    'Tìm được giá rẻ hơn',
    'Thời gian giao hàng quá lâu',
    'Lý do khác'
  ]

  useEffect(() => {
    fetchOrders()
  }, [page, statusFilter])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const filters: OrderFilters = {
        page,
        limit,
        sortBy: 'createdAt',
        sortOrder: 'desc'
      }
      
      if (statusFilter) {
        filters.status = statusFilter
      }

      const response = await orderApi.getOrders(filters)
      console.log('📦 Orders fetched:', response.data.orders.map(o => ({
        id: o.id,
        idLength: o.id.length,
        hasHyphens: o.id.includes('-'),
        status: o.status
      })))
      setOrders(response.data.orders)
      setTotalPages(response.data.totalPages)
      setTotal(response.data.total)
    } catch (error: any) {
      console.error('Error fetching orders:', error)
      toast.error(error.response?.data?.message || 'Không thể tải danh sách đơn hàng')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800'
      case OrderStatus.CONFIRMED:
        return 'bg-blue-100 text-blue-800'
      case OrderStatus.PROCESSING:
        return 'bg-purple-100 text-purple-800'
      case OrderStatus.SHIPPED:
        return 'bg-indigo-100 text-indigo-800'
      case OrderStatus.DELIVERED:
        return 'bg-green-100 text-green-800'
      case OrderStatus.COMPLETED:
        return 'bg-emerald-100 text-emerald-800'
      case OrderStatus.CANCELLED:
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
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

  const openCancelModal = (orderId: string) => {
    console.log('🔍 Opening cancel modal for orderId:', orderId)
    setSelectedOrderId(orderId)
    setCancelReason('')
    setCancelNotes('')
    setShowCancelModal(true)
  }

  const closeCancelModal = () => {
    setShowCancelModal(false)
    setSelectedOrderId(null)
    setCancelReason('')
    setCancelNotes('')
  }

  const handleCancelOrder = async () => {
    if (!selectedOrderId) return
    
    if (!cancelReason) {
      toast.error('Vui lòng chọn lý do hủy đơn')
      return
    }

    console.log('🚀 Cancelling order:', {
      orderId: selectedOrderId,
      reason: cancelReason,
      notes: cancelNotes
    })

    try {
      setCancelling(true)
      const response = await orderApi.cancelOrder(selectedOrderId, cancelReason, cancelNotes)
      console.log('✅ Cancel response:', response)
      
      toast.success('Đơn hàng đã được hủy thành công!')
      closeCancelModal()
      fetchOrders() // Refresh orders list
    } catch (error: any) {
      console.error('❌ Error cancelling order:', error)
      console.error('❌ Error response:', error.response?.data)
      
      // Show detailed error message
      const errorMessage = error.response?.data?.message || 'Không thể hủy đơn hàng'
      toast.error(errorMessage, { duration: 5000 })
    } finally {
      setCancelling(false)
    }
  }

  const canCancelOrder = (status: OrderStatus) => {
    // Cho phép hủy khi: PENDING, CONFIRMED, PROCESSING
    return [
      OrderStatus.PENDING, 
      OrderStatus.CONFIRMED, 
      OrderStatus.PROCESSING
    ].includes(status)
  }

  const canConfirmDelivery = (status: OrderStatus) => {
    // Chỉ cho xác nhận khi đơn hàng đang giao (SHIPPED)
    // Admin chuyển sang SHIPPED = đang giao, customer xác nhận = DELIVERED
    return status === OrderStatus.SHIPPED
  }

  const handleConfirmDelivery = async (orderId: string) => {
    if (!confirm('Xác nhận bạn đã nhận được hàng?')) {
      return
    }

    try {
      await orderApi.confirmDelivery(orderId)
      toast.success('Đã xác nhận nhận hàng thành công! 🎉')
      fetchOrders() // Refresh danh sách
    } catch (error: any) {
      console.error('Error confirming delivery:', error)
      const errorMessage = error.response?.data?.message || 'Không thể xác nhận đã nhận hàng'
      toast.error(errorMessage)
    }
  }

  if (loading && orders.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Đơn hàng của tôi
        </h1>
        <p className="text-gray-600">
          Quản lý và theo dõi các đơn hàng của bạn
        </p>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex items-center gap-4">
          <FunnelIcon className="h-5 w-5 text-gray-500" />
          <label className="text-sm font-medium text-gray-700">
            Lọc theo trạng thái:
          </label>
          <select
            value={statusFilter || ''}
            onChange={(e) => {
              setStatusFilter(e.target.value ? e.target.value as OrderStatus : undefined)
              setPage(1)
            }}
            className="rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Tất cả</option>
            {Object.values(OrderStatus).map((status) => (
              <option key={status} value={status}>
                {OrderStatusLabels[status]}
              </option>
            ))}
          </select>
          {statusFilter && (
            <button
              onClick={() => {
                setStatusFilter(undefined)
                setPage(1)
              }}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <ShoppingBagIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Chưa có đơn hàng nào
          </h3>
          <p className="text-gray-500 mb-6">
            Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm ngay!
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200"
            >
              {/* Order Header */}
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <span className="text-sm text-gray-500">Mã đơn hàng:</span>
                      <p className="font-medium text-gray-900">#{order.id.slice(0, 8)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Ngày đặt:</span>
                      <p className="font-medium text-gray-900">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={clsx(
                      'px-3 py-1 rounded-full text-sm font-medium',
                      getStatusColor(order.status)
                    )}
                  >
                    {OrderStatusLabels[order.status]}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="px-6 py-4">
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4">
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                        <img
                          src={item.product.imageUrl || '/placeholder.png'}
                          alt={item.product.name}
                          className="h-full w-full object-cover object-center"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {item.product.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          Số lượng: {item.quantity} × {formatCurrency(Number(item.price))}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {formatCurrency(Number(item.price) * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Shipping Address */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500 mb-1">Địa chỉ giao hàng:</p>
                  <p className="text-sm text-gray-900">{order.shippingAddress}</p>
                  {order.notes && (
                    <>
                      <p className="text-sm text-gray-500 mt-2 mb-1">Ghi chú:</p>
                      <p className="text-sm text-gray-900">{order.notes}</p>
                    </>
                  )}
                </div>
              </div>

              {/* Order Footer */}
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm text-gray-500">Tổng cộng:</span>
                    <p className="text-lg font-bold text-gray-900">
                      {formatCurrency(Number(order.totalAmount))}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {canCancelOrder(order.status) && (
                      <button
                        onClick={() => openCancelModal(order.id)}
                        className="inline-flex items-center px-4 py-2 border border-red-300 rounded-md shadow-sm text-sm font-medium text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        <XMarkIcon className="h-4 w-4 mr-1" />
                        Hủy đơn hàng
                      </button>
                    )}
                    {canConfirmDelivery(order.status) && (
                      <button
                        onClick={() => handleConfirmDelivery(order.id)}
                        className="inline-flex items-center px-4 py-2 border border-green-300 rounded-md shadow-sm text-sm font-medium text-green-700 bg-white hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                      >
                        <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Đã nhận hàng
                      </button>
                    )}
                    <Link
                      to={`/order/${order.id}`}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Chi tiết đơn hàng
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel Order Modal */}
      <Transition appear show={showCancelModal} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={closeCancelModal}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900 mb-4"
                  >
                    ⚠️ Xác nhận hủy đơn hàng
                  </Dialog.Title>

                  <div className="mt-2">
                    <p className="text-sm text-gray-500 mb-4">
                      Bạn có chắc chắn muốn hủy đơn hàng này?
                    </p>

                    {selectedOrderId && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">
                          Mã đơn hàng: <span className="font-medium text-gray-900">#{selectedOrderId.slice(0, 8)}</span>
                        </p>
                      </div>
                    )}

                    <div className="space-y-4">
                      {/* Reason Select */}
                      <div>
                        <label htmlFor="cancelReason" className="block text-sm font-medium text-gray-700 mb-1">
                          Lý do hủy đơn <span className="text-red-500">*</span>
                        </label>
                        <select
                          id="cancelReason"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                          disabled={cancelling}
                        >
                          <option value="">-- Chọn lý do --</option>
                          {cancelReasons.map((reason) => (
                            <option key={reason} value={reason}>
                              {reason}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Notes Textarea */}
                      <div>
                        <label htmlFor="cancelNotes" className="block text-sm font-medium text-gray-700 mb-1">
                          Ghi chú (tùy chọn)
                        </label>
                        <textarea
                          id="cancelNotes"
                          value={cancelNotes}
                          onChange={(e) => setCancelNotes(e.target.value)}
                          rows={3}
                          className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                          placeholder="Nhập ghi chú thêm nếu cần..."
                          disabled={cancelling}
                        />
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-xs text-yellow-800">
                        <strong>Lưu ý:</strong> Sau khi hủy, sản phẩm sẽ được hoàn lại vào kho và bạn có thể đặt lại đơn hàng mới bất cứ lúc nào.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-3 justify-end">
                    <button
                      type="button"
                      className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={closeCancelModal}
                      disabled={cancelling}
                    >
                      Quay lại
                    </button>
                    <button
                      type="button"
                      className="inline-flex justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={handleCancelOrder}
                      disabled={cancelling || !cancelReason}
                    >
                      {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-6 rounded-lg shadow-sm">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className={clsx(
                'relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md',
                page === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              )}
            >
              Trước
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
              className={clsx(
                'ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md',
                page === totalPages
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              )}
            >
              Sau
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Hiển thị <span className="font-medium">{(page - 1) * limit + 1}</span> đến{' '}
                <span className="font-medium">
                  {Math.min(page * limit, total)}
                </span>{' '}
                trong tổng số <span className="font-medium">{total}</span> đơn hàng
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className={clsx(
                    'relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 text-sm font-medium',
                    page === 1
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-white text-gray-500 hover:bg-gray-50'
                  )}
                >
                  <ChevronLeftIcon className="h-5 w-5" />
                </button>
                <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  Trang {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                  className={clsx(
                    'relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 text-sm font-medium',
                    page === totalPages
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-white text-gray-500 hover:bg-gray-50'
                  )}
                >
                  <ChevronRightIcon className="h-5 w-5" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

