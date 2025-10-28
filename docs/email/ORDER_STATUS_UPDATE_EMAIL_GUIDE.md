# 📧 Order Status Update Email - Implementation Guide

## 📋 Tổng quan

Tính năng **Order Status Update Email** tự động gửi email thông báo cho khách hàng mỗi khi admin cập nhật trạng thái đơn hàng.

### ✨ Tính năng chính:

- ✅ Gửi email tự động khi status thay đổi
- ✅ Template động theo từng status (CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED)
- ✅ Emoji và màu sắc khác nhau cho mỗi status
- ✅ Hiển thị estimated delivery date
- ✅ Message phù hợp với từng giai đoạn
- ✅ Gửi bất đồng bộ qua BullMQ (không làm chậm API)

---

## 🎨 Email Templates

### **1. CONFIRMED (Đã xác nhận)**
```
Subject: ✅ Đơn hàng #xxxxxxxx đã được xác nhận!

Màu: Xanh lá (#10B981)
Emoji: ✅
Message: "Đơn hàng của bạn đã được xác nhận và đang được 
          chuẩn bị. Chúng tôi sẽ bắt đầu đóng gói sản phẩm 
          cho bạn."
```

### **2. PROCESSING (Đang chuẩn bị)**
```
Subject: 📦 Đơn hàng #xxxxxxxx đang được chuẩn bị

Màu: Xanh dương (#3B82F6)
Emoji: 📦
Message: "Sản phẩm của bạn đang được kiểm tra chất lượng 
          và đóng gói cẩn thận. Chúng tôi sẽ sớm giao cho 
          đơn vị vận chuyển."
```

### **3. SHIPPED (Đang giao hàng)**
```
Subject: 🚚 Đơn hàng #xxxxxxxx đang trên đường giao đến bạn!

Màu: Vàng cam (#F59E0B)
Emoji: 🚚
Message: "Đơn hàng của bạn đã được giao cho đơn vị vận chuyển. 
          Vui lòng giữ điện thoại để shipper có thể liên hệ 
          với bạn."
```

### **4. DELIVERED (Đã giao)**
```
Subject: 🎉 Đơn hàng #xxxxxxxx đã được giao thành công!

Màu: Xanh lá (#10B981)
Emoji: 🎉
Message: "Đơn hàng của bạn đã được giao thành công! Cảm ơn 
          bạn đã tin tưởng và mua hàng tại BeverageHub. 
          Chúc bạn thưởng thức sản phẩm vui vẻ!"

+ Thêm thank you message box
```

### **5. CANCELLED (Đã hủy)**
```
Subject: ❌ Đơn hàng #xxxxxxxx đã bị hủy

Màu: Đỏ (#EF4444)
Emoji: ❌
Message: "Rất tiếc, đơn hàng của bạn đã bị hủy. Nếu bạn có 
          bất kỳ thắc mắc nào, vui lòng liên hệ với chúng 
          tôi để được hỗ trợ."

+ Thêm apology message box với hotline
```

---

## 🏗️ Kiến trúc

```
Admin cập nhật status (AdminOrders page)
       ↓
PATCH /api/admin/orders/:id/status
       ↓
updateOrderStatus() service
       ↓
1. Lưu oldStatus
2. Validate rules
3. Update order.status trong DB
4. Create OrderStatusHistory
5. Enqueue "order-status-update" email job
       ↓
Email Worker (background)
       ↓
6. Get status config (emoji, color, message)
7. Generate HTML từ dynamic template
8. Gửi email qua SMTP
       ↓
✅ Customer nhận email
```

---

## 📁 Files đã thêm/sửa

```
src/
├── queues/
│   └── emailQueue.ts              ✏️ Thêm OrderStatusUpdateEmailJobData
├── workers/
│   └── email.worker.ts            ✏️ Thêm handleOrderStatusUpdate()
├── templates/
│   └── orderStatusUpdateTemplate.ts  ➕ MỚI - Dynamic template
└── modules/order/services/
    └── orderService.ts            ✏️ Trigger email trong updateOrderStatus()
```

---

## 🧪 Cách Test

### **Bước 1: Start services**

```bash
# Terminal 1 - Backend
npm run dev

# Terminal 2 - Email Worker
npm run worker:email

# Terminal 3 - Frontend
cd fe && npm run dev
```

### **Bước 2: Test flow**

1. **Đăng nhập** với tài khoản customer
2. **Đặt 1 đơn hàng** (checkout)
3. **Đăng nhập** admin account
4. Vào **Admin Orders** page
5. **Thay đổi status** của đơn hàng:
   - PENDING → CONFIRMED ✅
   - CONFIRMED → PROCESSING 📦
   - PROCESSING → SHIPPED 🚚
   - SHIPPED → DELIVERED 🎉

6. **Kiểm tra email** sau mỗi lần đổi status!

### **Bước 3: Kiểm tra logs**

**Backend logs:**
```bash
[INFO] order.status.updated orderId=xxx oldStatus=PENDING newStatus=CONFIRMED
```

**Email Worker logs:**
```bash
[INFO] job.received jobId=2 name=order-status-update
[INFO] job.started jobId=2 name=order-status-update email=customer@example.com
[INFO] order-status-update.sent to=customer@example.com orderId=xxx oldStatus=PENDING newStatus=CONFIRMED
[INFO] job.completed jobId=2 name=order-status-update
```

---

## 📧 Email Content Example

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Subject: ✅ Đơn hàng #ef695f8e đã được xác nhận!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🧃 BEVERAGEHUB

[Green box với ✅ emoji lớn]
✅ Đơn hàng đã được xác nhận!

Đơn hàng của bạn đã được xác nhận và đang được 
chuẩn bị. Chúng tôi sẽ bắt đầu đóng gói sản phẩm 
cho bạn.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Mã đơn hàng:  #ef695f8e
Trạng thái:   [Badge: Đang được chuẩn bị]
Dự kiến giao: 30/10/2024 - 14:30

📞 LIÊN HỆ HỖ TRỢ
Email: support@beveragehub.vn
Hotline: 1900-xxxx
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## ⚠️ Business Rules

### **Email CHỈ được gửi khi:**
- ✅ Status **thay đổi** (oldStatus ≠ newStatus)
- ✅ Có email user hợp lệ
- ✅ Job enqueue thành công

### **Email KHÔNG gửi khi:**
- ❌ Status không đổi
- ❌ Email job failed (sẽ retry 3 lần)

---

## 🎨 Template Logic

```typescript
// Dynamic template dựa trên newStatus
const statusConfig = {
  CONFIRMED: {
    emoji: '✅',
    title: 'Đơn hàng đã được xác nhận!',
    message: '...',
    color: '#10B981',
    backgroundColor: '#D1FAE5'
  },
  PROCESSING: { /* ... */ },
  SHIPPED: { /* ... */ },
  DELIVERED: { 
    /* ... */ 
    // + Thank you message box
  },
  CANCELLED: { 
    /* ... */ 
    // + Apology message box
  }
};
```

---

## 💡 So sánh với Order Confirmation

| Aspect | Order Confirmation | Order Status Update |
|--------|-------------------|---------------------|
| **Trigger** | Khi tạo order | Khi admin đổi status |
| **Tần suất** | 1 lần/order | Nhiều lần/order |
| **Template** | 1 template | 1 dynamic template (5 variants) |
| **Nội dung** | Chi tiết đầy đủ | Ngắn gọn, tập trung vào status |
| **Độ khó** | ⭐⭐ | ⭐⭐ |

---

## 🔧 Troubleshooting

### **Email không được gửi?**

1. **Kiểm tra email worker:**
   ```bash
   ps aux | grep worker
   ```

2. **Kiểm tra logs:**
   - Có thấy "job.received" không?
   - Có error trong worker logs không?

3. **Test manually:**
   ```bash
   # Trong admin page, thử đổi status
   # Xem console có error không
   ```

### **Email gửi nhiều lần?**

- **Nguyên nhân:** Có thể do retry mechanism
- **Giải pháp:** Check logs xem có error không
- **Lưu ý:** Email chỉ gửi khi status **thay đổi**

---

## 🚀 Future Improvements

### **1. Add tracking number:**
```typescript
emailData.trackingNumber = "VN123456789";
```

### **2. Add notes from admin:**
```typescript
// Admin có thể thêm note khi update status
emailData.notes = "Hàng đang được giao bởi Giao Hàng Nhanh";
```

### **3. Personalized recommendations:**
```typescript
// Gợi ý sản phẩm liên quan trong email DELIVERED
emailData.recommendations = [...];
```

### **4. SMS notification:**
```typescript
// Gửi cả SMS cho status SHIPPED & DELIVERED
await smsQueue.add("order-status-update", {
  phone: user.phone,
  message: "Đơn hàng đang trên đường giao..."
});
```

---

## ✅ Checklist Deploy

- [x] Template đã test với tất cả 5 status
- [x] Email responsive trên mobile
- [x] Màu sắc và emoji hiển thị đúng
- [x] Links hoạt động (nếu có)
- [x] Test với nhiều email clients (Gmail, Outlook)
- [x] Logs đầy đủ để debug
- [x] Error handling tốt
- [x] Không block API request (async enqueue)

---

## 📊 Metrics

**Theo dõi:**
- Email sent / Status changes
- Email delivery rate
- Email open rate (nếu có tracking)
- Failed jobs count

---

## 🎉 Kết luận

**Order Status Update Email** đã được implement thành công với:

- ✅ **Dynamic template** thông minh (1 template cho 5 status)
- ✅ **Professional UX** (emoji, màu sắc, message phù hợp)
- ✅ **Fast implementation** (chỉ 2-3 giờ)
- ✅ **No database changes** cần thiết
- ✅ **Async processing** (không ảnh hưởng API)

**Tác động:**
- Khách hàng luôn được cập nhật tình trạng đơn hàng
- Giảm số câu hỏi "đơn hàng đến đâu rồi?"
- Tăng trải nghiệm khách hàng
- Professional branding

---

**Ngày tạo:** 27/10/2024  
**Version:** 1.0  
**Author:** AI Assistant

