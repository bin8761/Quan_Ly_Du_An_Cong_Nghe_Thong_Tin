# 📧 Order Confirmation Email - Implementation Guide

## 📋 Tổng quan

Tính năng **Order Confirmation Email** tự động gửi email xác nhận đơn hàng cho khách hàng ngay sau khi đặt hàng thành công.

### ✨ Tính năng chính:

- ✅ Email HTML đẹp, responsive, chuyên nghiệp
- ✅ Hiển thị đầy đủ thông tin đơn hàng (mã đơn, sản phẩm, địa chỉ, tổng tiền)
- ✅ Timeline trực quan cho tiến trình đơn hàng
- ✅ Link theo dõi đơn hàng
- ✅ Thông tin liên hệ hỗ trợ
- ✅ Gửi bất đồng bộ qua BullMQ (không làm chậm API)
- ✅ Auto-retry nếu gửi thất bại (3 lần)

---

## 🏗️ Kiến trúc

```
Customer đặt hàng
       ↓
createOrder() API
       ↓
1. Tạo order trong database
2. Enqueue email job → BullMQ → Redis
       ↓
Email Worker (background process)
       ↓
3. Lấy job từ queue
4. Generate HTML từ template
5. Gửi email qua Nodemailer (SMTP)
       ↓
✅ Email đến customer
```

---

## 📁 Cấu trúc File

### **Files đã thêm/sửa:**

```
src/
├── queues/
│   └── emailQueue.ts              ✏️ Thêm OrderConfirmationEmailJobData
├── workers/
│   └── email.worker.ts            ✏️ Thêm handleOrderConfirmation()
├── templates/
│   └── orderConfirmationTemplate.ts  ➕ MỚI - HTML template
└── modules/order/services/
    └── orderService.ts            ✏️ Trigger gửi email trong createOrder()
```

---

## 🔧 Chi tiết Implementation

### **1. Email Queue (src/queues/emailQueue.ts)**

Thêm job type mới: `"order-confirmation"`

```typescript
export interface OrderConfirmationEmailJobData {
  to: string;
  orderId: string;
  customerName: string;
  orderDate: string;
  orderItems: Array<{
    productName: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  shippingAddress: string;
  customerPhone: string;
  paymentMethod: string;
  estimatedDeliveryDate: string;
  trackingUrl: string;
}
```

### **2. Email Template (src/templates/orderConfirmationTemplate.ts)**

Template HTML đẹp với:
- Header gradient (brand color)
- Success message box
- Các section rõ ràng (Order info, Items, Shipping, Total)
- Timeline trực quan (5 bước)
- CTA button "Theo dõi đơn hàng"
- Support section
- Footer

Hàm chính:
- `getOrderConfirmationEmailHtml(data)` → Trả về HTML string
- `getOrderConfirmationEmailSubject(orderId)` → Trả về subject

### **3. Email Worker (src/workers/email.worker.ts)**

Thêm handler:

```typescript
async function handleOrderConfirmation(data: OrderConfirmationEmailJobData) {
  const transporter = createTransport();
  const mail = getMailConfig();

  const htmlContent = getOrderConfirmationEmailHtml(data);
  const subject = getOrderConfirmationEmailSubject(data.orderId);

  await transporter.sendMail({
    from: mail.from || 'BeverageHub <noreply@beveragehub.vn>',
    to: data.to,
    subject: subject,
    html: htmlContent
  });

  workerLogger.info("order-confirmation.sent", {
    to: data.to,
    orderId: data.orderId
  });
}
```

### **4. Order Service (src/modules/order/services/orderService.ts)**

Sau khi tạo order thành công:

```typescript
// Send order confirmation email
const emailData: OrderConfirmationEmailJobData = {
  to: finalOrder.user.email,
  orderId: finalOrder.id,
  customerName: finalOrder.user.fullName || finalOrder.user.email,
  orderDate: finalOrder.createdAt.toISOString(),
  orderItems: finalOrder.items.map(item => ({
    productName: item.product.name,
    quantity: item.quantity,
    price: Number(item.price),
    subtotal: Number(item.price) * item.quantity
  })),
  subtotal: subtotal,
  shippingFee: SHIPPING_FEE,
  discount: 0,
  total: Number(finalOrder.totalAmount),
  shippingAddress: finalOrder.shippingAddress,
  customerPhone: finalOrder.user.phone || "Chưa cập nhật",
  paymentMethod: "COD (Thanh toán khi nhận hàng)",
  estimatedDeliveryDate: estimatedDeliveryDate.toISOString(),
  trackingUrl: `${frontendUrl}/order/${finalOrder.id}`
};

// Enqueue email job (fire and forget)
emailQueue.add("order-confirmation", emailData).catch(error => {
  console.error("Failed to enqueue order confirmation email:", error);
});
```

**⚠️ Lưu ý:** 
- Không `await` để không block API response
- Dùng `.catch()` để log error nhưng không throw (order đã tạo thành công rồi)

---

## 🧪 Cách Test

### **Bước 1: Đảm bảo services đang chạy**

```bash
# Terminal 1 - Backend
npm run dev

# Terminal 2 - Email Worker
npm run worker:email

# Terminal 3 - Frontend
cd fe
npm run dev

# Terminal 4 - Redis (nếu chưa chạy)
redis-server
```

### **Bước 2: Kiểm tra SMTP config**

Đảm bảo `.env` có cấu hình email đúng:

```env
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM="BeverageHub <noreply@beveragehub.vn>"

# Frontend URL (for tracking link)
FRONTEND_URL=http://localhost:5173
```

**⚠️ Lưu ý với Gmail:**
- Cần sử dụng **App Password**, không phải password thường
- Bật 2-Step Verification trong Google Account
- Tạo App Password tại: https://myaccount.google.com/apppasswords

### **Bước 3: Test qua Frontend**

1. Đăng ký/Đăng nhập tài khoản
2. Thêm sản phẩm vào giỏ hàng
3. Checkout
4. Kiểm tra email của bạn!

### **Bước 4: Kiểm tra logs**

**Backend logs:**
```bash
# Xem order creation
[INFO] order.created orderId=xxx userId=yyy
```

**Email Worker logs:**
```bash
# Xem job được nhận
[INFO] job.received jobId=1 name=order-confirmation

# Xem job started
[INFO] job.started jobId=1 name=order-confirmation email=customer@example.com

# Xem email sent
[INFO] order-confirmation.sent to=customer@example.com orderId=xxx

# Xem job completed
[INFO] job.completed jobId=1 name=order-confirmation
```

### **Bước 5: Kiểm tra BullMQ Dashboard (Optional)**

Nếu muốn xem trực quan:

```bash
# Install bull-board (optional)
npm install @bull-board/express @bull-board/api

# Hoặc dùng Redis CLI
redis-cli
> KEYS bh:emailQueue:*
> HGETALL bh:emailQueue:1
```

---

## 📧 Email Content Preview

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Subject: ✅ Đơn hàng #ef695f8e đã được đặt thành công!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🧃 BEVERAGEHUB
Hệ thống bán nước giải khát

✅ Đơn hàng đã được đặt thành công!
Xin chào Nguyễn Văn A, cảm ơn bạn đã đặt hàng tại BeverageHub!

📦 THÔNG TIN ĐƠN HÀNG
Mã đơn hàng:  #ef695f8e
Ngày đặt:     27/10/2024 - 14:30
Trạng thái:   Chờ xác nhận

🛒 CHI TIẾT SẢN PHẨM
1. Coca Cola 330ml
   Số lượng: 2 x 15,000đ = 30,000đ
2. Pepsi 1.5L
   Số lượng: 1 x 25,000đ = 25,000đ

📍 ĐỊA CHỈ GIAO HÀNG
Người nhận: Nguyễn Văn A
Số điện thoại: 0912345678
Địa chỉ: 123 Lê Lợi, Q1, TP.HCM

💰 TỔNG THANH TOÁN
Tạm tính:        55,000đ
Phí vận chuyển:  25,000đ
TỔNG CỘNG:       80,000đ

📦 TIẾN TRÌNH ĐƠN HÀNG
✅ Đơn hàng đã được đặt
⏳ Chờ xác nhận từ shop
⏳ Đang chuẩn bị hàng
⏳ Đang giao hàng
⏳ Đã giao

📅 Dự kiến giao hàng: 30/10/2024

[Theo dõi đơn hàng] → Link to tracking page

📞 LIÊN HỆ HỖ TRỢ
Email: support@beveragehub.vn
Hotline: 1900-xxxx
Thời gian: 8:00 - 22:00
```

---

## ⚠️ Troubleshooting

### **1. Email không được gửi**

**Kiểm tra:**
```bash
# 1. Email worker có đang chạy không?
ps aux | grep worker

# 2. Redis có đang chạy không?
redis-cli ping
# Expected: PONG

# 3. Kiểm tra logs của email worker
# Có thấy "job.received" không?

# 4. Kiểm tra SMTP credentials
# Thử gửi test email
```

**Nguyên nhân thường gặp:**
- ❌ Email worker chưa chạy
- ❌ Redis chưa start
- ❌ SMTP credentials sai
- ❌ Gmail block (cần App Password)
- ❌ Firewall block port 587

### **2. Email vào Spam**

**Giải pháp:**
- ✅ Dùng email domain chính thức (không phải Gmail personal)
- ✅ Setup SPF, DKIM, DMARC records
- ✅ Sử dụng dịch vụ SMTP chuyên nghiệp (SendGrid, AWS SES)
- ✅ Thêm "Unsubscribe" link (best practice)

### **3. Worker job failed**

```bash
# Xem error trong logs
[ERROR] job.failed jobId=1 name=order-confirmation error=...

# Common errors:
# - "Invalid login" → Sai SMTP credentials
# - "Connection timeout" → Firewall/network issue
# - "Template error" → Bug trong template code
```

**Fix:**
- Kiểm tra lại `.env`
- Kiểm tra network connection
- Xem stack trace để debug

### **4. Template không hiển thị đúng**

**Nguyên nhân:**
- Email client khác nhau render HTML khác nhau
- Gmail, Outlook, Yahoo có quy tắc CSS khác nhau

**Giải pháp:**
- ✅ Dùng inline CSS (đã implement)
- ✅ Tránh dùng flexbox/grid phức tạp
- ✅ Test trên nhiều email clients

**Tools test:**
- https://www.emailonacid.com/ (paid)
- https://litmus.com/ (paid)
- Gửi thử đến Gmail, Outlook, Yahoo

---

## 🚀 Nâng cao (Future Improvements)

### **1. Personalization**

```typescript
// Thêm recommended products
const recommendations = await getRecommendations(userId);

emailData.recommendations = recommendations;
```

### **2. A/B Testing**

```typescript
// Test 2 versions của email
const variant = Math.random() > 0.5 ? 'v1' : 'v2';
const htmlContent = variant === 'v1' 
  ? getTemplateV1(data) 
  : getTemplateV2(data);
```

### **3. Email tracking**

```typescript
// Thêm tracking pixel
const trackingPixel = `<img src="${apiUrl}/track/email/${orderId}/open" width="1" height="1" />`;
```

### **4. Dynamic shipping fee**

Hiện tại shipping fee là hardcoded 25,000đ. Có thể cải tiến:

```typescript
const shippingFee = await calculateShippingFee(address, orderTotal);
```

### **5. Voucher support**

Khi implement voucher system:

```typescript
const discount = order.voucherAmount || 0;
emailData.discount = discount;
emailData.voucherCode = order.voucherCode;
```

---

## 📊 Metrics & Monitoring

### **Metrics cần theo dõi:**

1. **Email delivery rate**
   - Sent / Total orders
   - Target: > 99%

2. **Email open rate**
   - (Nếu có tracking pixel)
   - Target: 30-40%

3. **Queue processing time**
   - Time từ enqueue → sent
   - Target: < 30 seconds

4. **Failed jobs**
   - Jobs failed sau 3 retries
   - Target: < 1%

### **Monitoring commands:**

```bash
# Check queue length
redis-cli LLEN bh:emailQueue:wait

# Check failed jobs
redis-cli LLEN bh:emailQueue:failed

# Check completed count
redis-cli GET bh:emailQueue:completed
```

---

## ✅ Checklist Deploy Production

- [ ] Test gửi email thành công
- [ ] Test với nhiều email clients (Gmail, Outlook, Yahoo)
- [ ] Test responsive trên mobile
- [ ] Kiểm tra tất cả links hoạt động
- [ ] Kiểm tra tracking URL đúng (FRONTEND_URL)
- [ ] Setup monitoring cho email queue
- [ ] Setup alert khi email failed
- [ ] Review email content (spelling, grammar)
- [ ] Test với nhiều scenarios (1 sản phẩm, nhiều sản phẩm, etc.)
- [ ] Chuẩn bị SMTP production (SendGrid/AWS SES)
- [ ] Setup SPF/DKIM records
- [ ] Test với production email domain

---

## 📚 Tài liệu tham khảo

- Nodemailer: https://nodemailer.com/
- BullMQ: https://docs.bullmq.io/
- Email best practices: https://www.emailonacid.com/blog/
- Responsive email design: https://www.campaignmonitor.com/dev-resources/guides/

---

## 🎉 Kết luận

Tính năng **Order Confirmation Email** đã được implement thành công với:

- ✅ **Dễ triển khai** (2-3 giờ)
- ✅ **Không cần database changes**
- ✅ **Không ảnh hưởng API performance** (background job)
- ✅ **Professional UX** (email HTML đẹp)
- ✅ **Reliable** (auto-retry mechanism)

**Tác động:**
- Tăng độ tin cậy của hệ thống
- Giảm số lượng câu hỏi "đơn hàng đã được đặt chưa?"
- Tạo ấn tượng chuyên nghiệp
- Chuẩn bị sẵn cho marketing email sau này

---

**Ngày tạo:** 27/10/2024  
**Version:** 1.0  
**Author:** AI Assistant

