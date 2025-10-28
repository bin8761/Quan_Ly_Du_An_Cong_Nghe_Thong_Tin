# ⚡ Quick Test: Order Confirmation Email

## 🚀 Bắt đầu nhanh (3 phút)

### **Bước 1: Start services**

```bash
# Terminal 1 - Backend
npm run dev

# Terminal 2 - Email Worker (QUAN TRỌNG!)
npm run worker:email

# Terminal 3 - Frontend
cd fe && npm run dev

# Terminal 4 - Redis (nếu chưa chạy)
redis-server
```

### **Bước 2: Kiểm tra config email**

File `.env` cần có:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password      # ← App Password, KHÔNG phải password thường!
EMAIL_FROM="BeverageHub <noreply@beveragehub.vn>"
FRONTEND_URL=http://localhost:5173
```

**⚠️ Gmail App Password:**
1. Bật 2-Step Verification: https://myaccount.google.com/security
2. Tạo App Password: https://myaccount.google.com/apppasswords
3. Copy password (16 ký tự) vào `SMTP_PASS`

### **Bước 3: Test**

1. Mở http://localhost:5173
2. Đăng nhập/Đăng ký
3. Thêm sản phẩm vào giỏ
4. Checkout
5. **Kiểm tra email!** 📧

---

## 🔍 Kiểm tra logs

### **Backend log** (Terminal 1):
```
[INFO] order.created orderId=xxx
```

### **Email Worker log** (Terminal 2):
```
[INFO] job.received jobId=1 name=order-confirmation
[INFO] job.started jobId=1 name=order-confirmation email=your@email.com
[INFO] order-confirmation.sent to=your@email.com orderId=xxx
[INFO] job.completed jobId=1 name=order-confirmation
```

**✅ Nếu thấy "order-confirmation.sent"** → Email đã gửi thành công!

---

## ❌ Troubleshooting nhanh

### **Email không đến?**

**1. Email worker có chạy không?**
```bash
ps aux | grep worker
```
➡️ **Nếu không:** `npm run worker:email`

**2. Redis có chạy không?**
```bash
redis-cli ping
```
➡️ **Nếu không:** `redis-server`

**3. SMTP credentials đúng không?**
- Kiểm tra lại `.env`
- Đảm bảo dùng **App Password**, không phải password Gmail

**4. Kiểm tra spam folder**
- Email có thể vào spam lần đầu tiên

**5. Xem error logs**
```bash
# Terminal của Email Worker
# Có error "Invalid login" hoặc "Connection timeout" không?
```

---

## ✅ Checklist

- [ ] Backend đang chạy (`npm run dev`)
- [ ] Email Worker đang chạy (`npm run worker:email`) ← **QUAN TRỌNG!**
- [ ] Frontend đang chạy (`npm run dev`)
- [ ] Redis đang chạy
- [ ] `.env` có SMTP config đúng
- [ ] Gmail App Password đã setup
- [ ] Đã test checkout
- [ ] Email đã nhận được

---

## 📧 Email sẽ trông như thế nào?

- **Subject:** ✅ Đơn hàng #xxxxxxxx đã được đặt thành công!
- **Nội dung:**
  - Header gradient đẹp với logo BeverageHub
  - Success message màu xanh
  - Thông tin đơn hàng (mã, ngày, trạng thái)
  - Danh sách sản phẩm
  - Địa chỉ giao hàng
  - Tổng thanh toán (với breakdown)
  - Timeline tiến trình đơn hàng (5 bước)
  - Nút "Theo dõi đơn hàng"
  - Thông tin liên hệ hỗ trợ

---

## 🎯 Next Steps

Sau khi test thành công:
1. ✅ Commit code
2. ✅ Đọc `ORDER_CONFIRMATION_EMAIL_GUIDE.md` để hiểu chi tiết
3. ✅ Chuẩn bị deploy production (setup SMTP production)

---

**Cần hỗ trợ?** Xem file `ORDER_CONFIRMATION_EMAIL_GUIDE.md` để biết chi tiết!

