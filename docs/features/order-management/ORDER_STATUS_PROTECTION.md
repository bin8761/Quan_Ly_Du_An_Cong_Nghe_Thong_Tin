# 🔒 Order Status Protection - Bảo vệ trạng thái đơn hàng

## 📋 Tổng quan

Tính năng **Order Status Protection** ngăn chặn admin thay đổi trạng thái của các đơn hàng đã ở trạng thái cuối cùng (CANCELLED hoặc DELIVERED).

## ⚠️ Vấn đề cũ

**Trước khi có protection:**
```
Khách hủy đơn → Status: CANCELLED
      ↓
Admin vẫn có thể chuyển về: PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED
      ↓
❌ Không logic! Đơn đã hủy không thể "hồi sinh"
```

## ✅ Giải pháp

### **Backend Validation**

**File:** `src/modules/order/services/orderService.ts`

```typescript
export async function updateOrderStatus(
  prisma: PrismaClient,
  orderId: string,
  status: OrderStatus
): Promise<OrderWithItems | null> {
  // Kiểm tra đơn hàng có tồn tại không
  const existingOrder = await prisma.order.findUnique({
    where: { id: orderId }
  });

  if (!existingOrder) {
    throw new Error("Order not found");
  }

  // ❌ Không cho phép thay đổi status nếu đơn hàng đã bị hủy
  if (existingOrder.status === OrderStatus.CANCELLED) {
    throw new Error(
      "Không thể thay đổi trạng thái đơn hàng đã bị hủy. " +
      "Đơn hàng đã hủy là trạng thái cuối cùng và không thể thay đổi."
    );
  }

  // ❌ Không cho phép chuyển từ DELIVERED về status khác
  if (existingOrder.status === OrderStatus.DELIVERED && status !== OrderStatus.CANCELLED) {
    throw new Error(
      "Không thể thay đổi trạng thái đơn hàng đã giao thành công. " +
      "Nếu cần hủy, vui lòng chuyển sang trạng thái HỦY."
    );
  }

  // Update status
  return prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: { ... }
  });
}
```

### **Frontend UI Protection**

**File:** `fe/src/pages/admin/AdminOrders.tsx`

**Hiển thị badge tĩnh** thay vì dropdown:

```tsx
{order.status === OrderStatus.CANCELLED || order.status === OrderStatus.DELIVERED ? (
  // Badge tĩnh - KHÔNG thể thay đổi
  <div className="flex items-center gap-2">
    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
      Đã hủy
    </span>
    <span className="text-xs text-gray-500 italic">
      (Không thể thay đổi)
    </span>
  </div>
) : (
  // Dropdown - Cho phép thay đổi
  <select value={order.status} onChange={...}>
    ...
  </select>
)}
```

**Error handling:**

```typescript
const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
  try {
    await orderApi.updateOrderStatus(orderId, newStatus)
    toast.success('Cập nhật trạng thái thành công!')
    fetchOrders()
  } catch (error: any) {
    // Hiển thị error message chi tiết từ backend
    const errorMessage = error.response?.data?.message || 'Không thể cập nhật trạng thái'
    toast.error(errorMessage, {
      duration: 5000, // Hiển thị lâu để admin đọc được
      style: { maxWidth: '500px' }
    })
  }
}
```

## 🎯 Quy tắc Status Protection

### ✅ Cho phép:

| Từ Status | Sang Status | Cho phép? | Lý do |
|-----------|-------------|-----------|-------|
| PENDING | CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED | ✅ | Đơn mới có thể chuyển sang bất kỳ status nào |
| CONFIRMED | PROCESSING, SHIPPED, DELIVERED, CANCELLED | ✅ | Đã xác nhận có thể tiếp tục hoặc hủy |
| PROCESSING | SHIPPED, DELIVERED, CANCELLED | ✅ | Đang xử lý có thể tiếp tục hoặc hủy |
| SHIPPED | DELIVERED, CANCELLED | ✅ | Đang giao có thể hoàn thành hoặc hủy |
| DELIVERED | CANCELLED | ✅ | Đã giao có thể hủy (nếu có vấn đề) |

### ❌ KHÔNG cho phép:

| Từ Status | Sang Status | Cho phép? | Lý do |
|-----------|-------------|-----------|-------|
| **CANCELLED** | **BẤT KỲ** | ❌ | **Đơn đã hủy không thể "hồi sinh"** |
| DELIVERED | PENDING, CONFIRMED, PROCESSING, SHIPPED | ❌ | Đã giao xong không thể lùi lại |

## 📊 Flow Diagram

### **Luồng bình thường:**

```
PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED ✅
   ↓         ↓            ↓           ↓
CANCELLED  CANCELLED   CANCELLED  CANCELLED
```

### **Luồng bị chặn:**

```
CANCELLED ❌→ PENDING     (KHÔNG được phép!)
CANCELLED ❌→ CONFIRMED   (KHÔNG được phép!)
CANCELLED ❌→ PROCESSING  (KHÔNG được phép!)
CANCELLED ❌→ SHIPPED     (KHÔNG được phép!)
CANCELLED ❌→ DELIVERED   (KHÔNG được phép!)

DELIVERED ❌→ PENDING     (KHÔNG được phép!)
DELIVERED ❌→ CONFIRMED   (KHÔNG được phép!)
DELIVERED ❌→ PROCESSING  (KHÔNG được phép!)
DELIVERED ❌→ SHIPPED     (KHÔNG được phép!)
DELIVERED ✅→ CANCELLED   (Cho phép nếu cần)
```

## 🧪 Test Cases

### Test 1: Khách hủy đơn → Admin cố thay đổi status

**Bước test:**
1. Đăng nhập customer → Đặt đơn hàng
2. Customer hủy đơn → Status: CANCELLED
3. Đăng nhập admin → Vào "Admin Orders"
4. Tìm đơn hàng đã hủy

**Kết quả mong đợi:**
- ✅ UI hiển thị badge tĩnh: "Đã hủy (Không thể thay đổi)"
- ✅ KHÔNG có dropdown để thay đổi status
- ✅ Admin không thể click để thay đổi

### Test 2: Admin cố gắng thay đổi bằng API (bypass frontend)

**Bước test:**
1. Tạo 1 đơn hàng đã hủy
2. Dùng Postman/curl gọi API:

```bash
PUT /api/orders/admin/:orderId/status
{
  "status": "CONFIRMED"
}
```

**Kết quả mong đợi:**
- ✅ Backend trả về 400 Bad Request
- ✅ Error message: "Không thể thay đổi trạng thái đơn hàng đã bị hủy. Đơn hàng đã hủy là trạng thái cuối cùng và không thể thay đổi."

### Test 3: Đơn đã giao (DELIVERED)

**Bước test:**
1. Tạo 1 đơn hàng → Admin chuyển status: DELIVERED
2. Vào "Admin Orders"
3. Tìm đơn hàng đã giao

**Kết quả mong đợi:**
- ✅ UI hiển thị badge tĩnh: "Đã nhận hàng (Hoàn thành)"
- ✅ KHÔNG có dropdown
- ✅ Admin KHÔNG thể thay đổi về PENDING, CONFIRMED, PROCESSING, SHIPPED
- ✅ Nhưng vẫn có thể chuyển sang CANCELLED (nếu cần)

### Test 4: Error message hiển thị đúng

**Bước test:**
1. Tạo đơn hàng đã hủy
2. Dùng browser DevTools → Console:

```javascript
// Giả sử bypass frontend, gọi API trực tiếp
fetch('/api/orders/admin/abc123/status', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ...' },
  body: JSON.stringify({ status: 'CONFIRMED' })
})
```

**Kết quả mong đợi:**
- ✅ Toast error hiển thị message đầy đủ
- ✅ Duration: 5 giây (để đọc được)
- ✅ Max width: 500px (không bị cắt text)

## 🛡️ Security Benefits

### 1. **Data Integrity**
- Đảm bảo trạng thái đơn hàng logic
- Không có đơn hàng "zombie" (đã hủy nhưng lại active)

### 2. **Business Logic**
- Đơn đã hủy → Stock đã hoàn lại
- Nếu cho phép "hồi sinh" → Stock sẽ sai số

### 3. **Audit Trail**
- Trạng thái cuối cùng rõ ràng
- Không có confusion trong lịch sử đơn hàng

## 💡 Best Practices

### Backend:
- ✅ Luôn validate status transition
- ✅ Throw error message rõ ràng
- ✅ Log các attempt thay đổi status bất hợp lệ

### Frontend:
- ✅ Disable UI nếu không cho phép
- ✅ Hiển thị tooltip/label giải thích
- ✅ Toast error dễ đọc, đủ thời gian

### Database:
- ✅ Có thể thêm `status_changed_at` timestamp
- ✅ Có thể log status history trong bảng riêng

## 🔮 Future Enhancements

### Phase 1 (Hiện tại):
- ✅ Prevent CANCELLED → Any status
- ✅ Prevent DELIVERED → Non-CANCELLED status
- ✅ UI disable dropdown
- ✅ Backend validation

### Phase 2 (Tương lai):
- [ ] Status history tracking (audit log)
- [ ] Admin comment khi thay đổi status
- [ ] Email notification khi status thay đổi
- [ ] Status change approval workflow

### Phase 3 (Nâng cao):
- [ ] Role-based status permissions
- [ ] Automatic status transition (sau X ngày)
- [ ] Status change analytics
- [ ] Refund workflow cho CANCELLED orders

## 📚 Related Docs

- [Order Cancellation Guide](./ORDER_CANCELLATION_GUIDE.md)
- [Order Tracking Guide](./ORDER_TRACKING_GUIDE.md)

<!-- Các tài liệu sau chưa được tạo:
- Order Management Guide
- Admin Guide
-->

---

**Cập nhật lần cuối:** 27/10/2025  
**Version:** 1.0.0  
**Author:** BeverageHub Team

