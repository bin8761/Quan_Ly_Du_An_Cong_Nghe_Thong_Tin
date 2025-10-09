Chức Năng Ưu Tiên

Quản lý sản phẩm: CRUD sản phẩm, phân loại (nước ngọt, nước ép…), quản lý tồn kho, import hình ảnh.
Giỏ hàng & đặt hàng: thêm/giảm sản phẩm, phí giao hàng, mã giảm giá đơn giản, tạo đơn và gửi thông báo mail.
Thanh toán: trước mắt hỗ trợ COD hoặc chuyển khoản, chuẩn bị chỗ tích hợp cổng thanh toán sau này.
Quản lý đơn hàng: cập nhật trạng thái (mới, đang giao, hoàn tất), lọc theo ngày/khách.
Khách hàng: đăng ký/đăng nhập, xem lịch sử đơn, lưu địa chỉ nhận hàng.
Báo cáo: doanh thu ngày/tuần, tồn kho cảnh báo thấp, sản phẩm bán chạy.
Chức năng user profile 

Kiến Trúc & Công Nghệ

Monolithic Node.js/Express: tách module routes, controllers, services, repositories để dễ bảo trì.
MySQL (qua XAMPP): dùng ORM như Prisma hoặc Sequelize để quản lý schema; plan migration ngay từ đầu.
Frontend: cân nhắc React/Vue hoặc render server-side với template (EJS/Handlebars) nếu muốn giản lược.
Các Khía Cạnh Hỗ Trợ

Xác thực: JWT hoặc session cookie; phân quyền admin/khách.
Validation: áp dụng Zod/Joi ở layer request.
Logging & monitoring: tối thiểu ghi log lỗi và request.
DevOps: viết script seed dữ liệu mẫu, file .env cho cấu hình DB.

Quản lý sản phẩm (CRUD, phân loại, tồn kho, upload hình) chưa có vì không tồn tại module/schema liên quan (TODO.md:3; thiếu toàn bộ tầng route/service/repository).
Giỏ hàng & đặt hàng (thêm/xóa sản phẩm, phí giao hàng, mã giảm giá, gửi mail xác nhận) chưa được hiện thực (TODO.md:4; không có module cart/order).
Thanh toán (COD/chuyển khoản và chuẩn bị gateway) chưa có nơi cấu hình hoặc xử lý (TODO.md:5).
Quản lý đơn hàng (cập nhật trạng thái, lọc theo ngày/khách hàng) chưa có route/controller/service tương ứng (TODO.md:6).
Tính năng khách hàng ngoài đăng ký/đăng nhập như lịch sử đơn, lưu địa chỉ giao nhận vẫn thiếu (TODO.md:7); bảng User cũng chưa lưu được danh sách địa chỉ.
Báo cáo doanh thu, cảnh báo tồn kho, top-selling chưa có backend hay job tổng hợp dữ liệu (TODO.md:8).
Trang/thao tác user profile chưa được xây dựng (TODO.md:9).
Các tiện ích hỗ trợ như logging nâng cao, monitoring, kiến trúc module cho sản phẩm/đơn hàng cần bám theo phần “Kiến Trúc & Công Nghệ” trong TODO.md và mở rộng tương ứng.