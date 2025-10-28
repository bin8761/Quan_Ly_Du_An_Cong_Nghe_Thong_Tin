import { OrderStatus, OrderStatusLabels } from '../../services/orderApi'
import {
  CheckCircleIcon,
  ClockIcon,
  TruckIcon,
  XCircleIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

interface TimelineEvent {
  status: OrderStatus
  timestamp: string | null
  notes: string | null
  isCompleted: boolean
  isCurrent: boolean
  order: number
}

interface OrderTrackingTimelineProps {
  timeline: TimelineEvent[]
}

export default function OrderTrackingTimeline({ timeline }: OrderTrackingTimelineProps) {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Chưa cập nhật'
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusIcon = (event: TimelineEvent) => {
    if (event.status === OrderStatus.CANCELLED) {
      return <XCircleIcon className="h-8 w-8" />
    }
    if (event.status === OrderStatus.SHIPPED) {
      return <TruckIcon className="h-8 w-8" />
    }
    if (event.isCompleted) {
      return <CheckCircleIcon className="h-8 w-8" />
    }
    return <ClockIcon className="h-8 w-8" />
  }

  const getStatusColor = (event: TimelineEvent) => {
    if (event.status === OrderStatus.CANCELLED) {
      return 'text-red-600 bg-red-100 border-red-300'
    }
    if (event.isCompleted) {
      return 'text-green-600 bg-green-100 border-green-300'
    }
    if (event.isCurrent) {
      return 'text-blue-600 bg-blue-100 border-blue-300 ring-4 ring-blue-50'
    }
    return 'text-gray-400 bg-gray-100 border-gray-300'
  }

  const getLineColor = (index: number) => {
    const event = timeline[index]
    const nextEvent = timeline[index + 1]
    
    if (!nextEvent) return ''
    
    if (event.isCompleted && nextEvent.isCompleted) {
      return 'bg-green-500'
    }
    if (event.isCompleted || event.isCurrent) {
      return 'bg-gradient-to-b from-green-500 to-gray-300'
    }
    return 'bg-gray-300'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        📦 Theo dõi đơn hàng
      </h2>

      {/* Timeline */}
      <div className="relative">
        {timeline.map((event, index) => (
          <div key={event.status} className="relative pb-8 last:pb-0">
            {/* Connecting Line */}
            {index < timeline.length - 1 && (
              <div
                className={clsx(
                  'absolute left-4 top-12 w-0.5 h-full -translate-x-1/2',
                  getLineColor(index)
                )}
              />
            )}

            {/* Event Card */}
            <div className="flex items-start gap-4">
              {/* Icon */}
              <div
                className={clsx(
                  'flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-200',
                  getStatusColor(event)
                )}
              >
                {getStatusIcon(event)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className={clsx(
                    'text-base font-semibold',
                    event.isCompleted ? 'text-gray-900' : 'text-gray-500'
                  )}>
                    {OrderStatusLabels[event.status]}
                  </h3>
                  {event.isCurrent && (
                    <span className="px-2 py-0.5 text-xs font-medium text-blue-700 bg-blue-100 rounded-full animate-pulse">
                      Hiện tại
                    </span>
                  )}
                </div>

                {event.timestamp && (
                  <p className="text-sm text-gray-600 mb-1">
                    🕐 {formatDate(event.timestamp)}
                  </p>
                )}

                {event.notes && (
                  <p className="text-sm text-gray-600">
                    {event.notes}
                  </p>
                )}

                {!event.timestamp && !event.isCompleted && !event.isCurrent && (
                  <p className="text-sm text-gray-400 italic">
                    Đang chờ xử lý...
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Help Text */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <p className="text-sm text-gray-500 text-center">
          💡 <strong>Lưu ý:</strong> Trạng thái đơn hàng được cập nhật tự động. 
          Trang sẽ tự động làm mới mỗi 30 giây.
        </p>
      </div>
    </div>
  )
}

