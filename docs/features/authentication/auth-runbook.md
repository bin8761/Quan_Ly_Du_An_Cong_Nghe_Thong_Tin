# Cẩm nang vận hành Authentication

Tài liệu này hướng dẫn các bước vận hành mô-đun xác thực trong môi trường thực tế.

## 1. Mở khóa tài khoản bị khóa

Hệ thống sẽ khóa tài khoản sau khi đăng nhập sai nhiều lần liên tiếp (xem `AUTH_LOCKOUT_MAX_ATTEMPTS`, `AUTH_LOCKOUT_DURATION`). Để mở khóa ngay lập tức:

1. **Thông qua Prisma Studio**
   ```bash
   npm run prisma:studio
   ```
   - Mở bảng `User`.
   - Tìm người dùng cần mở khóa.
   - Đặt `failedAttempts = 0`, `lockedUntil = NULL`.
   - Lưu lại.

2. **Thông qua script tương tác** (ts-node)
   ```bash
   npx ts-node -e "import prisma from './src/lib/prisma';(async () => { await prisma.user.update({ where: { email: 'user@example.com' }, data: { failedAttempts: 0, lockedUntil: null } }); console.log('Unlocked'); process.exit(0); })();"
   ```

3. **Kiểm tra lại**
   - Thử đăng nhập hoặc xem log sự kiện `auth.login.success`.
   - Bảo đảm bộ đếm rate-limit đã được reset (`redis-cli > keys rate:login*`).

## 2. Xoay vòng (rotate) secret

### 2.1 JWT secret
1. Tạo secret mới: `openssl rand -hex 32`.
2. Cập nhật `.env` (hoặc secret manager) với `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` mới.
3. Triển khai cấu hình mới.
4. Thu hồi refresh token hiện có để buộc người dùng đăng nhập lại:
   ```bash
   npx ts-node -e "import prisma from './src/lib/prisma';(async () => { await prisma.refreshToken.updateMany({ where: { revokedAt: null }, data: { revokedAt: new Date() } }); console.log('Revoked refresh tokens'); process.exit(0); })();"
   ```
5. Thông báo trước cho người dùng nếu thao tác trong giờ làm việc.

### 2.2 Thông tin SMTP
1. Lấy mật khẩu/app password mới từ nhà cung cấp.
2. Cập nhật `SMTP_PASSWORD` (và `SMTP_USER` nếu đổi tài khoản) trong `.env` hoặc secret store.
3. Khởi động lại email worker và API:
   ```bash
   npm run worker:email
   npm run dev
   ```
   (Sử dụng script deploy tương ứng nếu đang ở môi trường sản xuất.)
4. Gửi email thử và kiểm tra log `job.completed`.

### 2.3 Cấu hình Redis
1. Cập nhật `REDIS_URL` cho cả tiến trình API và worker.
2. Khởi động lại các dịch vụ đang kết nối Redis.
3. Kiểm tra health check và đảm bảo queue không bị treo.

## 3. Giám sát hàng đợi email

### 3.1 Kiểm tra nhanh bằng CLI
- Dùng script BullMQ (tự tạo nếu chưa có):
  ```bash
  npx ts-node ./scripts/emailQueueStatus.ts
  ```
  Script nên kết nối tới `emailQueue` và in ra số job đang chờ, đang xử lý, thất bại.

### 3.2 Sử dụng Redis CLI
1. Kết nối: `redis-cli -u $REDIS_URL`.
2. Liệt kê key hàng đợi: `keys bh:emailQueue*`.
3. Kiểm tra số lượng: `llen bh:emailQueue:wait`, `llen bh:emailQueue:failed`.

### 3.3 Theo dõi log worker
- Giữ worker chạy dưới PM2 hoặc nodemon để không mất log.
- Theo dõi các log `job.failed`, `worker.error`.
- Khi job tồn đọng:
  1. Khởi động lại worker.
  2. Kiểm tra lại thông tin SMTP.
  3. Xem payload job để phát hiện dữ liệu lỗi.

### 3.4 Cảnh báo & metric (tùy chọn)
- Tích hợp Bull Board hoặc dashboard riêng để quan sát theo thời gian thực.
- Xuất thêm metric: độ sâu queue, thời gian xử lý trung bình, tỷ lệ job lỗi.

---

Luôn cập nhật runbook khi quy trình vận hành thay đổi.
