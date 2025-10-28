# 🚫 Hướng dẫn sử dụng tính năng Hủy đơn hàng (Customer)

## 📋 Tổng quan

Tính năng **Order Cancellation (Customer)** cho phép khách hàng tự hủy đơn hàng của mình khi đơn hàng vẫn ở trạng thái **Chờ xác nhận (PENDING)**.

## ✨ Tính năng chính

- ✅ Khách hàng tự hủy đơn hàng (không cần liên hệ admin)
- ✅ Chỉ cho phép hủy khi đơn hàng ở trạng thái PENDING
- ✅ Bắt buộc chọn lý do hủy đơn
- ✅ Tự động hoàn lại số lượng sản phẩm vào kho
- ✅ Modal xác nhận để tránh hủy nhầm
- ✅ Thông báo rõ ràng khi không thể hủy

## 🎯 Quy tắc hủy đơn

### ✅ Được phép hủy:
- ✅ Đơn hàng có trạng thái: **PENDING** (Chờ xác nhận)

### ❌ KHÔNG được phép hủy:
- ❌ **CONFIRMED** - Đã xác nhận (shop đang chuẩn bị)
- ❌ **PROCESSING** - Đang xử lý (đang đóng gói)
- ❌ **SHIPPED** - Đang giao hàng (đã giao shipper)
- ❌ **DELIVERED** - Đã giao thành công
- ❌ **CANCELLED** - Đã hủy rồi

**Lý do:** Khi admin đã xác nhận đơn, shop đã bắt đầu chuẩn bị hàng. Khách hàng cần liên hệ hotline: **1900 1234** để hủy.

## 📱 Hướng dẫn sử dụng (Customer)

### Bước 1: Vào trang "Đơn hàng của tôi"

1. Đăng nhập vào tài khoản
2. Click vào **"Đơn hàng của tôi"** trong sidebar
3. Xem danh sách các đơn hàng

### Bước 2: Chọn đơn hàng muốn hủy

Tìm đơn hàng có trạng thái: **⏳ Chờ xác nhận**

Chỉ những đơn hàng này mới có nút **"Hủy đơn hàng"**

### Bước 3: Click nút "Hủy đơn hàng"

Click vào nút **🚫 Hủy đơn hàng** (màu đỏ) bên phải đơn hàng

### Bước 4: Điền thông tin hủy

Modal xác nhận sẽ hiện lên:

**Thông tin cần điền:**
- **Lý do hủy** (bắt buộc): Chọn từ danh sách
  - Đặt nhầm sản phẩm
  - Đặt nhầm số lượng
  - Đổi ý không mua
  - Tìm được giá rẻ hơn
  - Thời gian giao hàng quá lâu
  - Lý do khác

- **Ghi chú** (tùy chọn): Nhập thêm chi tiết nếu cần

### Bước 5: Xác nhận hủy

1. Kiểm tra lại mã đơn hàng
2. Click **"Xác nhận hủy"** (màu đỏ)
3. Đợi xử lý (1-2 giây)

### Bước 6: Hoàn thành! ✅

- Thông báo: **"Đơn hàng đã được hủy thành công!"**
- Đơn hàng chuyển sang trạng thái: **❌ Đã hủy**
- Sản phẩm được hoàn lại vào kho
- Bạn có thể đặt lại đơn hàng mới

## ❌ Trường hợp không thể hủy

### Trường hợp 1: Đơn hàng đã được xác nhận

```
❌ Lỗi: "Đơn hàng đã được xác nhận, không thể tự hủy. 
         Vui lòng liên hệ hotline: 1900 1234 để được hỗ trợ."
```

**Giải pháp:** Gọi hotline hoặc liên hệ admin qua email

### Trường hợp 2: Không chọn lý do hủy

```
❌ Lỗi: "Vui lòng chọn lý do hủy đơn"
```

**Giải pháp:** Chọn 1 lý do từ danh sách dropdown

### Trường hợp 3: Đơn hàng không tồn tại

```
❌ Lỗi: "Order not found or you don't have permission to cancel this order"
```

**Giải pháp:** Kiểm tra lại mã đơn hàng, đảm bảo đơn hàng thuộc về bạn

## 🔧 API Endpoints

### Backend API

**Endpoint:** `POST /api/orders/:orderId/cancel`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "reason": "Đặt nhầm sản phẩm",
  "notes": "Muốn mua size khác"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "id": "abc-123-def",
    "status": "CANCELLED",
    "notes": "[HỦY BỞI KHÁCH HÀNG] Đặt nhầm sản phẩm: Muốn mua size khác",
    ...
  },
  "message": "Đơn hàng đã được hủy thành công"
}
```

**Response (Error - 400):**
```json
{
  "success": false,
  "message": "Đơn hàng đã được xác nhận, không thể tự hủy. Vui lòng liên hệ hotline: 1900 1234 để được hỗ trợ."
}
```

### Frontend API Call

```typescript
import { orderApi } from '../services/orderApi'

// Cancel order
await orderApi.cancelOrder(
  orderId, 
  'Đặt nhầm sản phẩm', 
  'Muốn mua size khác'
)
```

## 💻 Kiến trúc code

### Backend

#### 1. Validation Schema
**File:** `src/modules/order/validation/orderSchemas.ts`

```typescript
export const cancelOrderSchema = z.object({
  params: z.object({
    orderId: z.string().uuid("Invalid order ID format")
  }),
  body: z.object({
    reason: z.string().min(1, "Cancellation reason is required"),
    notes: z.string().optional()
  })
});
```

#### 2. Service
**File:** `src/modules/order/services/orderService.ts`

```typescript
export async function cancelOrder(
  prisma: PrismaClient,
  orderId: string,
  userId: string,
  reason: string,
  notes?: string
): Promise<OrderWithItems> {
  // 1. Kiểm tra ownership
  // 2. Kiểm tra status (chỉ cho PENDING)
  // 3. Transaction:
  //    - Update status → CANCELLED
  //    - Hoàn stock
  // 4. Return order
}
```

#### 3. Controller
**File:** `src/modules/order/controllers/orderController.ts`

```typescript
export async function cancelOrderController(req: Request, res: Response) {
  const userId = req.authContext!.user.id;
  const { params, body } = cancelOrderSchema.parse(req);
  
  const order = await cancelOrder(
    prisma, 
    params.orderId, 
    userId, 
    body.reason, 
    body.notes
  );
  
  res.json({
    success: true,
    data: order,
    message: "Đơn hàng đã được hủy thành công"
  });
}
```

#### 4. Route
**File:** `src/modules/order/routes/orderRoutes.ts`

```typescript
router.post("/:orderId/cancel", authenticate, cancelOrderController);
```

### Frontend

#### 1. API Service
**File:** `fe/src/services/orderApi.ts`

```typescript
async cancelOrder(orderId: string, reason: string, notes?: string) {
  const response = await api.post(`/api/orders/${orderId}/cancel`, { 
    reason, 
    notes 
  })
  return response.data
}
```

#### 2. OrderHistoryPage
**File:** `fe/src/pages/customer/OrderHistoryPage.tsx`

**State:**
```typescript
const [showCancelModal, setShowCancelModal] = useState(false)
const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
const [cancelReason, setCancelReason] = useState('')
const [cancelNotes, setCancelNotes] = useState('')
const [cancelling, setCancelling] = useState(false)
```

**Functions:**
```typescript
const openCancelModal = (orderId: string) => { ... }
const closeCancelModal = () => { ... }
const handleCancelOrder = async () => { ... }
const canCancelOrder = (status: OrderStatus) => { ... }
```

**UI Components:**
- Cancel button (chỉ hiện khi PENDING)
- Cancel modal (Headless UI Dialog)
- Reason dropdown
- Notes textarea

## 🧪 Testing

### Test Case 1: Hủy đơn thành công (PENDING)

**Bước test:**
1. Đăng nhập: `customer@example.com` / `password`
2. Đặt 1 đơn hàng mới
3. Vào "Đơn hàng của tôi"
4. Click "Hủy đơn hàng"
5. Chọn lý do: "Đặt nhầm sản phẩm"
6. Click "Xác nhận hủy"

**Kết quả mong đợi:**
- ✅ Thông báo: "Đơn hàng đã được hủy thành công!"
- ✅ Status chuyển → CANCELLED
- ✅ Stock được hoàn lại
- ✅ Notes có prefix: "[HỦY BỞI KHÁCH HÀNG]"

### Test Case 2: Không thể hủy (CONFIRMED)

**Bước test:**
1. Đăng nhập admin
2. Xác nhận 1 đơn hàng → CONFIRMED
3. Logout, đăng nhập customer
4. Vào "Đơn hàng của tôi"
5. Tìm đơn hàng đã CONFIRMED

**Kết quả mong đợi:**
- ✅ Không có nút "Hủy đơn hàng"
- ✅ (Nếu gọi API trực tiếp) → Lỗi 400: "Đơn hàng đã được xác nhận..."

### Test Case 3: Không chọn lý do

**Bước test:**
1. Click "Hủy đơn hàng"
2. Không chọn lý do
3. Click "Xác nhận hủy"

**Kết quả mong đợi:**
- ✅ Nút "Xác nhận hủy" bị disabled
- ✅ (Nếu bypass) → Toast: "Vui lòng chọn lý do hủy đơn"

### Test Case 4: Stock restoration

**Bước test:**
1. Kiểm tra stock sản phẩm: Ví dụ 100
2. Đặt hàng 10 sản phẩm → Stock: 90
3. Hủy đơn
4. Kiểm tra lại stock

**Kết quả mong đợi:**
- ✅ Stock quay lại: 100
- ✅ Không mất dữ liệu

## 🔐 Security

### 1. Authorization
- ✅ Chỉ owner mới hủy được đơn của mình
- ✅ JWT authentication required
- ✅ Check `userId` match với `order.userId`

### 2. Validation
- ✅ UUID validation cho `orderId`
- ✅ Reason required
- ✅ Status validation (chỉ PENDING)

### 3. Transaction
- ✅ Dùng Prisma transaction
- ✅ Rollback nếu có lỗi
- ✅ Đảm bảo data consistency

## 📊 Database Changes

### Order table
**Column `notes` được update:**

```sql
-- Trước khi hủy
notes: "Giao ngoài giờ hành chính"

-- Sau khi hủy
notes: "[HỦY BỞI KHÁCH HÀNG] Đặt nhầm sản phẩm: Muốn mua size khác"
```

### Product table
**Column `stock` được increment:**

```sql
-- Trước: product.stock = 90
-- Hủy đơn 10 sản phẩm
-- Sau: product.stock = 100
```

## 🎨 UI/UX

### Visual Feedback

**Cancel Button:**
- 🎨 Màu đỏ (red-700)
- 🖼️ Icon: XMarkIcon
- 🔘 Chỉ hiện khi PENDING

**Modal:**
- ⚠️ Icon cảnh báo
- 📋 Dropdown lý do
- 📝 Textarea ghi chú
- 💡 Warning box (màu vàng)
- 🔴 Nút xác nhận màu đỏ

**Notifications:**
- ✅ Success: Toast màu xanh
- ❌ Error: Toast màu đỏ

## 🚀 Deployment

### Checklist

- [x] Backend API tested
- [x] Frontend UI tested
- [x] Validation tested
- [x] Stock restoration tested
- [x] Error handling tested
- [x] Security tested
- [ ] Email notification (future)
- [ ] Admin notification (future)
- [ ] Refund handling (future - nếu có thanh toán online)

## 📚 Tài liệu liên quan

- [Order Tracking Guide](./ORDER_TRACKING_GUIDE.md)
- [Order Status Protection](./ORDER_STATUS_PROTECTION.md)

<!-- Các tài liệu sau chưa được tạo:
- Order Management Guide
- API Documentation
- Admin Order Guide
-->

## 🐛 Troubleshooting

### Lỗi: "Order not found"

**Nguyên nhân:**
- Order ID sai
- Order không thuộc về user hiện tại

**Giải pháp:**
- Kiểm tra lại order ID
- Đảm bảo đăng nhập đúng tài khoản

### Lỗi: "Cannot cancel order"

**Nguyên nhân:**
- Order không ở trạng thái PENDING

**Giải pháp:**
- Liên hệ hotline: 1900 1234
- Email: support@beveragehub.com

### Stock không được hoàn

**Nguyên nhân:**
- Transaction bị rollback
- Database error

**Giải pháp:**
- Kiểm tra logs backend
- Retry cancel order
- Liên hệ admin nếu vẫn lỗi

---

**Cập nhật lần cuối:** 27/10/2025  
**Version:** 1.0.0  
**Author:** BeverageHub Team

