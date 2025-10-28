import type { OrderConfirmationEmailJobData } from "../queues/emailQueue";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

export function getOrderConfirmationEmailHtml(data: OrderConfirmationEmailJobData): string {
  const shortOrderId = data.orderId.substring(0, 8);
  
  return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Xác nhận đơn hàng #${shortOrderId}</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background-color: #f5f5f5;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 20px auto;
      background-color: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .header {
      background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
      color: white;
      padding: 30px 20px;
      text-align: center;
    }
    .header h1 {
      margin: 0 0 10px 0;
      font-size: 28px;
      font-weight: 600;
    }
    .header p {
      margin: 0;
      font-size: 14px;
      opacity: 0.9;
    }
    .content {
      padding: 30px 20px;
    }
    .success-message {
      background-color: #F0FDF4;
      border-left: 4px solid #10B981;
      padding: 15px;
      margin-bottom: 25px;
      border-radius: 4px;
    }
    .success-message h2 {
      color: #10B981;
      margin: 0 0 5px 0;
      font-size: 18px;
    }
    .success-message p {
      margin: 0;
      color: #166534;
      font-size: 14px;
    }
    .section {
      background-color: #F9FAFB;
      border: 1px solid #E5E7EB;
      border-radius: 6px;
      padding: 20px;
      margin-bottom: 20px;
    }
    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #1F2937;
      margin: 0 0 15px 0;
      padding-bottom: 10px;
      border-bottom: 2px solid #3B82F6;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 14px;
    }
    .info-label {
      font-weight: 600;
      color: #4B5563;
    }
    .info-value {
      color: #1F2937;
      text-align: right;
    }
    .order-items {
      background-color: #ffffff;
      border: 1px solid #E5E7EB;
      border-radius: 6px;
      overflow: hidden;
    }
    .item {
      padding: 15px;
      border-bottom: 1px solid #F3F4F6;
    }
    .item:last-child {
      border-bottom: none;
    }
    .item-name {
      font-weight: 600;
      color: #1F2937;
      margin-bottom: 5px;
    }
    .item-details {
      font-size: 14px;
      color: #6B7280;
    }
    .total-section {
      background-color: #ffffff;
      border: 2px solid #3B82F6;
      border-radius: 6px;
      padding: 20px;
      margin: 20px 0;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 14px;
    }
    .total-row.grand-total {
      border-top: 2px solid #3B82F6;
      margin-top: 10px;
      padding-top: 15px;
      font-size: 18px;
      font-weight: 700;
      color: #1F2937;
    }
    .timeline {
      margin: 20px 0;
    }
    .timeline-item {
      display: flex;
      align-items: center;
      padding: 10px 0;
      font-size: 14px;
    }
    .timeline-icon {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 15px;
      flex-shrink: 0;
    }
    .timeline-icon.completed {
      background-color: #10B981;
      color: white;
    }
    .timeline-icon.pending {
      background-color: #E5E7EB;
      color: #9CA3AF;
    }
    .button {
      display: inline-block;
      background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
      color: white !important;
      padding: 14px 32px;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      text-align: center;
      margin: 20px 0;
      box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);
    }
    .button:hover {
      background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
    }
    .support-section {
      background-color: #F9FAFB;
      border: 1px solid #E5E7EB;
      border-radius: 6px;
      padding: 20px;
      margin-top: 30px;
      text-align: center;
    }
    .support-section h3 {
      margin: 0 0 15px 0;
      color: #1F2937;
      font-size: 16px;
    }
    .support-section p {
      margin: 5px 0;
      font-size: 14px;
      color: #4B5563;
    }
    .footer {
      text-align: center;
      padding: 20px;
      background-color: #F9FAFB;
      border-top: 1px solid #E5E7EB;
      font-size: 12px;
      color: #6B7280;
    }
    .footer p {
      margin: 5px 0;
    }
    @media only screen and (max-width: 600px) {
      .container {
        margin: 0;
        border-radius: 0;
      }
      .content {
        padding: 20px 15px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <h1>🧃 BeverageHub</h1>
      <p>Hệ thống bán nước giải khát</p>
    </div>
    
    <!-- Content -->
    <div class="content">
      <!-- Success Message -->
      <div class="success-message">
        <h2>✅ Đơn hàng đã được đặt thành công!</h2>
        <p>Xin chào <strong>${data.customerName}</strong>, cảm ơn bạn đã đặt hàng tại BeverageHub! Đơn hàng của bạn đã được tiếp nhận và đang được xử lý.</p>
      </div>
      
      <!-- Order Info -->
      <div class="section">
        <h3 class="section-title">📦 Thông tin đơn hàng</h3>
        <div class="info-row">
          <span class="info-label">Mã đơn hàng:</span>
          <span class="info-value">#${shortOrderId}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Ngày đặt:</span>
          <span class="info-value">${formatDate(data.orderDate)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Trạng thái:</span>
          <span class="info-value" style="color: #F59E0B; font-weight: 600;">Chờ xác nhận</span>
        </div>
      </div>
      
      <!-- Order Items -->
      <div class="section">
        <h3 class="section-title">🛒 Chi tiết sản phẩm</h3>
        <div class="order-items">
          ${data.orderItems.map((item, index) => `
            <div class="item">
              <div class="item-name">${index + 1}. ${item.productName}</div>
              <div class="item-details">
                Số lượng: ${item.quantity} x ${formatCurrency(item.price)} = ${formatCurrency(item.subtotal)}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- Shipping Address -->
      <div class="section">
        <h3 class="section-title">📍 Địa chỉ giao hàng</h3>
        <div class="info-row">
          <span class="info-label">Người nhận:</span>
          <span class="info-value">${data.customerName}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Số điện thoại:</span>
          <span class="info-value">${data.customerPhone}</span>
        </div>
        <div class="info-row" style="display: block;">
          <span class="info-label">Địa chỉ:</span>
          <div class="info-value" style="text-align: left; margin-top: 5px; color: #1F2937;">${data.shippingAddress}</div>
        </div>
      </div>
      
      <!-- Total Amount -->
      <div class="total-section">
        <h3 class="section-title" style="border: none; padding-bottom: 0; margin-bottom: 10px;">💰 Tổng thanh toán</h3>
        ${data.discount > 0 ? `
        <div class="total-row">
          <span>Tạm tính:</span>
          <span>${formatCurrency(data.total + data.discount)}</span>
        </div>
        <div class="total-row">
          <span>Giảm giá:</span>
          <span style="color: #10B981;">-${formatCurrency(data.discount)}</span>
        </div>
        ` : ''}
        <div class="total-row grand-total">
          <span>TỔNG CỘNG:</span>
          <span style="color: #3B82F6;">${formatCurrency(data.total)}</span>
        </div>
      </div>
      
      <!-- Order Timeline -->
      <div class="section">
        <h3 class="section-title">📦 Tiến trình đơn hàng</h3>
        <div class="timeline">
          <div class="timeline-item">
            <div class="timeline-icon completed">✓</div>
            <span style="font-weight: 600; color: #10B981;">Đơn hàng đã được đặt</span>
          </div>
          <div class="timeline-item">
            <div class="timeline-icon pending">⏳</div>
            <span style="color: #6B7280;">Chờ xác nhận từ shop</span>
          </div>
          <div class="timeline-item">
            <div class="timeline-icon pending">⏳</div>
            <span style="color: #6B7280;">Đang chuẩn bị hàng</span>
          </div>
          <div class="timeline-item">
            <div class="timeline-icon pending">⏳</div>
            <span style="color: #6B7280;">Đang giao hàng</span>
          </div>
          <div class="timeline-item">
            <div class="timeline-icon pending">⏳</div>
            <span style="color: #6B7280;">Đã giao</span>
          </div>
        </div>
        <div style="margin-top: 15px; padding: 12px; background-color: #EFF6FF; border-radius: 4px; font-size: 14px; color: #1E40AF;">
          <strong>📅 Dự kiến giao hàng:</strong> ${formatDate(data.estimatedDeliveryDate)}
        </div>
      </div>
      
      <!-- Support Section -->
      <div class="support-section">
        <h3>📞 Liên hệ hỗ trợ</h3>
        <p>Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ:</p>
        <p><strong>📧 Email:</strong> support@beveragehub.vn</p>
        <p><strong>📱 Hotline:</strong> 1900-xxxx</p>
        <p><strong>⏰ Thời gian:</strong> 8:00 - 22:00 hàng ngày</p>
      </div>
    </div>
    
    <!-- Footer -->
    <div class="footer">
      <p><strong>Cảm ơn bạn đã tin tưởng BeverageHub! 🙏</strong></p>
      <p>BeverageHub Team - www.beveragehub.vn</p>
      <p style="margin-top: 15px; color: #9CA3AF;">Email này được gửi tự động, vui lòng không reply.</p>
    </div>
  </div>
</body>
</html>
  `;
}

export function getOrderConfirmationEmailSubject(orderId: string): string {
  const shortOrderId = orderId.substring(0, 8);
  return `✅ Đơn hàng #${shortOrderId} đã được đặt thành công!`;
}

