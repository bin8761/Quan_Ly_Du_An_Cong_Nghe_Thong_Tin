# 📦 Order Tracking (Track & Trace) - Hướng dẫn sử dụng

## 🎯 Tổng quan

Tính năng **Order Tracking** cho phép khách hàng theo dõi chi tiết tiến trình đơn hàng của mình từ lúc đặt đến lúc nhận hàng theo thời gian thực.

## ✨ Tính năng đã implement

✅ **Timeline UI đẹp với status tracking**
✅ **API lưu status history vào database**
✅ **Auto-refresh real-time** (mỗi 30 giây)
✅ **Estimated delivery time** (3 ngày từ lúc đặt)

---

## 🎨 Giao diện Timeline

### **Visual Timeline (Dòng thời gian)**

```
┌────────────────────────────────────────────┐
│  📦 Theo dõi đơn hàng                      │
├────────────────────────────────────────────┤
│                                            │
│  🚚 Dự kiến giao hàng: 30/10/2025         │
│                                            │
│  ✅ Đơn hàng đã đặt                        │
│  │  🕐 27/10/2025 10:00 AM                │
│  │  Đơn hàng đã được tạo                  │
│  │                                        │
│  ✅ Đã xác nhận                            │
│  │  🕐 27/10/2025 11:30 AM                │
│  │  Đơn hàng đã được xác nhận             │
│  │                                        │
│  🔵 Đang đóng gói (Hiện tại) ⚡            │
│  │  🕐 27/10/2025 2:00 PM                 │
│  │  Đơn hàng đang được xử lý              │
│  │                                        │
│  ⚪ Đang giao hàng                          │
│  │  Đang chờ xử lý...                     │
│  │                                        │
│  ⚪ Đã giao thành công                      │
│     Đang chờ xử lý...                     │
│                                            │
│  💡 Trang sẽ tự động làm mới mỗi 30s      │
└────────────────────────────────────────────┘
```

### **Ý nghĩa màu sắc:**

- ✅ **Xanh lá** - Đã hoàn thành
- 🔵 **Xanh dương** - Đang thực hiện (hiện tại)
- ⚪ **Xám** - Chưa bắt đầu
- 🔴 **Đỏ** - Đã hủy

---

## 🔧 Kiến trúc & Implementation

### **1. Database Schema**

**Model:** `OrderStatusHistory`

```prisma
model OrderStatusHistory {
  id        String      @id @default(uuid())
  orderId   String
  status    OrderStatus
  notes     String?     @db.Text
  createdBy String?     // User ID hoặc Admin ID
  createdAt DateTime    @default(now())
  order     Order       @relation(fields: [orderId], references: [id])
  
  @@index([orderId])
  @@index([createdAt])
  @@map("order_status_history")
}
```

**Relation với Order:**

```prisma
model Order {
  // ... other fields
  statusHistory OrderStatusHistory[]
}
```

### **2. Backend API**

#### **Endpoint:**

```
GET /api/orders/:orderId/tracking
```

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "order": {
      "id": "abc-123",
      "status": "PROCESSING",
      "totalAmount": 150000,
      "shippingAddress": "123 ABC, Q1, TP.HCM",
      "createdAt": "2025-10-27T10:00:00Z",
      "updatedAt": "2025-10-27T14:00:00Z"
    },
    "timeline": [
      {
        "status": "PENDING",
        "timestamp": "2025-10-27T10:00:00Z",
        "notes": "Đơn hàng đã được tạo",
        "isCompleted": true,
        "isCurrent": false,
        "order": 1
      },
      {
        "status": "CONFIRMED",
        "timestamp": "2025-10-27T11:30:00Z",
        "notes": "Đơn hàng đã được xác nhận",
        "isCompleted": true,
        "isCurrent": false,
        "order": 2
      },
      {
        "status": "PROCESSING",
        "timestamp": "2025-10-27T14:00:00Z",
        "notes": "Đơn hàng đang được xử lý",
        "isCompleted": false,
        "isCurrent": true,
        "order": 3
      },
      {
        "status": "SHIPPED",
        "timestamp": null,
        "notes": null,
        "isCompleted": false,
        "isCurrent": false,
        "order": 4
      },
      {
        "status": "DELIVERED",
        "timestamp": null,
        "notes": null,
        "isCompleted": false,
        "isCurrent": false,
        "order": 5
      }
    ],
    "estimatedDeliveryDate": "2025-10-30T10:00:00Z",
    "user": { ... },
    "items": [ ... ]
  }
}
```

#### **Service Logic:**

```typescript
export async function getOrderTracking(
  prisma: PrismaClient,
  orderId: string,
  userId?: string
): Promise<any> {
  // 1. Get order with status history
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      statusHistory: {
        orderBy: { createdAt: 'asc' }
      }
    }
  });

  // 2. Build timeline with all possible statuses
  const timeline = [PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED].map(status => {
    const historyEntry = order.statusHistory.find(h => h.status === status);
    return {
      status,
      timestamp: historyEntry?.createdAt || null,
      notes: historyEntry?.notes || null,
      isCompleted: historyEntry !== undefined,
      isCurrent: order.status === status && !historyEntry
    };
  });

  // 3. Calculate estimated delivery (3 days from creation)
  const estimatedDeliveryDate = new Date(order.createdAt);
  estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 3);

  return { order, timeline, estimatedDeliveryDate };
}
```

### **3. Frontend Components**

#### **OrderTrackingTimeline Component:**

**Location:** `fe/src/components/order/OrderTrackingTimeline.tsx`

**Features:**
- Timeline visual với icons
- Màu sắc động theo trạng thái
- Connecting lines giữa các events
- Timestamp formatting
- Estimated delivery date display
- Badge "Hiện tại" animate pulse

**Props:**

```typescript
interface OrderTrackingTimelineProps {
  timeline: TimelineEvent[]
  estimatedDeliveryDate?: string
}

interface TimelineEvent {
  status: OrderStatus
  timestamp: string | null
  notes: string | null
  isCompleted: boolean
  isCurrent: boolean
  order: number
}
```

#### **OrderDetailPage Updates:**

**Auto-refresh logic:**

```typescript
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
```

### **4. Status History Tracking**

Mỗi khi thay đổi status, system tự động tạo history entry:

#### **Khi tạo đơn (createOrder):**

```typescript
await prisma.orderStatusHistory.create({
  data: {
    orderId: newOrder.id,
    status: OrderStatus.PENDING,
    notes: "Đơn hàng đã được tạo",
    createdBy: userId
  }
});
```

#### **Khi admin update status (updateOrderStatus):**

```typescript
const statusMessages: Record<OrderStatus, string> = {
  PENDING: "Đơn hàng đang chờ xác nhận",
  CONFIRMED: "Đơn hàng đã được xác nhận",
  PROCESSING: "Đơn hàng đang được xử lý",
  SHIPPED: "Đơn hàng đang được giao",
  DELIVERED: "Đơn hàng đã giao thành công",
  CANCELLED: "Đơn hàng đã bị hủy"
};

await prisma.orderStatusHistory.create({
  data: {
    orderId,
    status,
    notes: statusMessages[status],
    createdBy: adminId
  }
});
```

#### **Khi khách hủy đơn (cancelOrder):**

```typescript
await prisma.orderStatusHistory.create({
  data: {
    orderId,
    status: OrderStatus.CANCELLED,
    notes: `Khách hàng hủy đơn - ${reason}: ${notes}`,
    createdBy: userId
  }
});
```

---

## 🧪 Testing Guide

### **Test 1: Xem tracking cho đơn mới**

1. **Đặt 1 đơn hàng mới:**
   - Đăng nhập customer
   - Thêm sản phẩm vào giỏ → Checkout
   
2. **Xem tracking:**
   - Vào "Đơn hàng của tôi"
   - Click "Chi tiết đơn hàng"
   
3. **Kết quả mong đợi:**
   - ✅ Timeline hiển thị 5 trạng thái
   - ✅ PENDING: màu xanh, timestamp có
   - ✅ Các status khác: màu xám, "Đang chờ xử lý..."
   - ✅ Estimated delivery date: +3 ngày

### **Test 2: Admin update status → Timeline tự động cập nhật**

1. **Đăng nhập admin:**
   - Admin Dashboard → Orders
   - Chọn đơn hàng → Update status: CONFIRMED

2. **Customer view:**
   - Đợi tối đa 30 giây (auto-refresh)
   - Hoặc reload trang

3. **Kết quả mong đợi:**
   - ✅ Timeline cập nhật tự động
   - ✅ CONFIRMED: màu xanh, timestamp mới
   - ✅ CONFIRMED: badge "Hiện tại" (animate pulse)

### **Test 3: Khách hủy đơn**

1. **Customer hủy đơn:**
   - Vào chi tiết đơn hàng
   - Click "Hủy đơn hàng" → Chọn lý do → Xác nhận

2. **Xem tracking sau khi hủy:**
   - Timeline hiển thị CANCELLED ở cuối
   - Màu đỏ, có timestamp và lý do

3. **Kết quả mong đợi:**
   - ✅ Timeline có status CANCELLED
   - ✅ Notes: "Khách hàng hủy đơn - [lý do]"
   - ✅ Màu đỏ, icon XCircle

### **Test 4: Auto-refresh**

1. **Mở 2 browser:**
   - Browser 1: Customer - Xem chi tiết đơn hàng
   - Browser 2: Admin - Admin Orders

2. **Admin thay đổi status:**
   - Browser 2: Update status → PROCESSING

3. **Quan sát Browser 1:**
   - Trong vòng 30 giây, timeline tự động cập nhật
   - Không cần reload trang thủ công

4. **Kết quả mong đợi:**
   - ✅ Timeline cập nhật tự động sau tối đa 30s
   - ✅ Không có flash/reload toàn trang
   - ✅ Smooth transition

---

## 📊 Database Migration

**Migration file:** `prisma/migrations/20251027104505_add_order_status_history/migration.sql`

**SQL:**

```sql
CREATE TABLE `order_status_history` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED') NOT NULL,
    `notes` TEXT NULL,
    `createdBy` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `order_status_history_orderId_idx`(`orderId`),
    INDEX `order_status_history_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Add foreign key constraint
ALTER TABLE `order_status_history` 
ADD CONSTRAINT `order_status_history_orderId_fkey` 
FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) 
ON DELETE CASCADE ON UPDATE CASCADE;
```

---

## 🚀 Deployment Checklist

- [x] Database migration chạy thành công
- [x] Backend API tested
- [x] Frontend component tested
- [x] Auto-refresh hoạt động
- [x] Estimated delivery time tính đúng
- [x] Status history được lưu đúng
- [x] Timeline UI responsive
- [ ] Email notification khi status thay đổi (future)
- [ ] Push notification (future)
- [ ] SMS updates (future)

---

## 🎁 Lợi ích

### **Cho Khách hàng:**
- ✅ Biết rõ đơn hàng đang ở đâu
- ✅ Yên tâm, không lo lắng
- ✅ Không cần gọi hotline hỏi
- ✅ Trải nghiệm mua sắm tốt hơn

### **Cho Shop:**
- ✅ Giảm số lượng call/email hỏi đơn hàng
- ✅ Tăng uy tín, chuyên nghiệm
- ✅ Khách hàng hài lòng hơn
- ✅ Tăng tỷ lệ mua lại

---

## 🔮 Future Enhancements

### **Phase 1 (Hiện tại):**
- ✅ Timeline UI
- ✅ Status history trong DB
- ✅ Auto-refresh 30s
- ✅ Estimated delivery time

### **Phase 2 (Tương lai):**
- [ ] Real-time updates với WebSocket
- [ ] Email notification khi status thay đổi
- [ ] SMS updates
- [ ] Push notifications (PWA)
- [ ] Shipper info (tên, SĐT, ảnh)
- [ ] Tracking number từ đơn vị vận chuyển

### **Phase 3 (Nâng cao):**
- [ ] Live map (Google Maps integration)
- [ ] QR code tracking
- [ ] Predicted delivery time (AI)
- [ ] Delay notifications
- [ ] Customer rating sau DELIVERED

---

## 📚 API Reference

### **GET /api/orders/:orderId/tracking**

**Description:** Lấy thông tin tracking đầy đủ cho một đơn hàng

**Authentication:** Required (JWT)

**Parameters:**
- `orderId` (path): Order ID (UUID)

**Response 200:**
```json
{
  "success": true,
  "data": {
    "order": { ... },
    "timeline": [ ... ],
    "estimatedDeliveryDate": "2025-10-30T10:00:00Z",
    "user": { ... },
    "items": [ ... ]
  }
}
```

**Response 403:**
```json
{
  "success": false,
  "message": "Unauthorized"
}
```

**Response 404:**
```json
{
  "success": false,
  "message": "Order not found"
}
```

---

## 💡 Tips & Best Practices

### **Backend:**
- ✅ Luôn lưu status history trong transaction
- ✅ Thêm notes mô tả rõ ràng
- ✅ Lưu `createdBy` để audit trail
- ✅ Index `orderId` và `createdAt` cho performance

### **Frontend:**
- ✅ Auto-refresh nhưng không spam API
- ✅ Hiển thị loading state khi fetch
- ✅ Smooth transitions giữa các states
- ✅ Clear visual indicators (màu sắc, icons)
- ✅ Mobile responsive

### **UX:**
- ✅ Timeline từ trên xuống (chronological)
- ✅ Current status nổi bật (animate pulse)
- ✅ Estimated delivery rõ ràng
- ✅ Help text giải thích auto-refresh

---

**Cập nhật lần cuối:** 27/10/2025  
**Version:** 1.0.0  
**Author:** BeverageHub Team

