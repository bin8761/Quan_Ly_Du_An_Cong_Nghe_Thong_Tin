import type { OrderStatusUpdateEmailJobData } from "../queues/emailQueue";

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

interface StatusConfig {
  emoji: string;
  title: string;
  message: string;
  color: string;
  backgroundColor: string;
  action?: string;
}

function getStatusConfig(status: string): StatusConfig {
  const configs: Record<string, StatusConfig> = {
    CONFIRMED: {
      emoji: '✅',
      title: 'Đơn hàng đã được xác nhận!',
      message: 'Đơn hàng của bạn đã được xác nhận và đang được chuẩn bị. Chúng tôi sẽ bắt đầu đóng gói sản phẩm cho bạn.',
      color: '#10B981',
      backgroundColor: '#D1FAE5',
      action: 'Đơn hàng đang được chuẩn bị'
    },
    PROCESSING: {
      emoji: '📦',
      title: 'Đơn hàng đang được chuẩn bị',
      message: 'Sản phẩm của bạn đang được kiểm tra chất lượng và đóng gói cẩn thận. Chúng tôi sẽ sớm giao cho đơn vị vận chuyển.',
      color: '#3B82F6',
      backgroundColor: '#DBEAFE',
      action: 'Đang đóng gói sản phẩm'
    },
    SHIPPED: {
      emoji: '🚚',
      title: 'Đơn hàng đang trên đường giao đến bạn!',
      message: 'Đơn hàng của bạn đã được giao cho đơn vị vận chuyển. Vui lòng giữ điện thoại để shipper có thể liên hệ với bạn.',
      color: '#F59E0B',
      backgroundColor: '#FEF3C7',
      action: 'Đang vận chuyển'
    },
    DELIVERED: {
      emoji: '🎉',
      title: 'Đơn hàng đã giao thành công!',
      message: 'Bạn đã xác nhận nhận hàng thành công! Cảm ơn bạn đã tin tưởng và mua hàng tại BeverageHub. Chúc bạn thưởng thức sản phẩm vui vẻ!',
      color: '#10B981',
      backgroundColor: '#D1FAE5',
      action: 'Đã giao hàng'
    },
    COMPLETED: {
      emoji: '✅',
      title: 'Đơn hàng hoàn thành!',
      message: 'Đơn hàng đã được xử lý hoàn tất. Cảm ơn bạn đã mua hàng tại BeverageHub!',
      color: '#059669',
      backgroundColor: '#A7F3D0',
      action: 'Hoàn thành'
    },
    CANCELLED: {
      emoji: '❌',
      title: 'Đơn hàng đã bị hủy',
      message: 'Rất tiếc, đơn hàng của bạn đã bị hủy. Nếu bạn có bất kỳ thắc mắc nào, vui lòng liên hệ với chúng tôi để được hỗ trợ.',
      color: '#EF4444',
      backgroundColor: '#FEE2E2',
      action: 'Đã hủy'
    }
  };

  return configs[status] || {
    emoji: 'ℹ️',
    title: 'Đơn hàng đã được cập nhật',
    message: 'Trạng thái đơn hàng của bạn đã thay đổi.',
    color: '#6B7280',
    backgroundColor: '#F3F4F6',
    action: 'Đã cập nhật'
  };
}

export function getOrderStatusUpdateEmailHtml(data: OrderStatusUpdateEmailJobData): string {
  const shortOrderId = data.orderId.substring(0, 8);
  const config = getStatusConfig(data.newStatus);
  
  return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cập nhật đơn hàng #${shortOrderId}</title>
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
    .status-update-box {
      background-color: ${config.backgroundColor};
      border-left: 4px solid ${config.color};
      padding: 20px;
      margin-bottom: 25px;
      border-radius: 4px;
      text-align: center;
    }
    .status-emoji {
      font-size: 48px;
      margin-bottom: 10px;
    }
    .status-title {
      color: ${config.color};
      font-size: 22px;
      font-weight: 700;
      margin: 0 0 10px 0;
    }
    .status-message {
      color: #374151;
      font-size: 15px;
      line-height: 1.6;
      margin: 0;
    }
    .order-info {
      background-color: #F9FAFB;
      border: 1px solid #E5E7EB;
      border-radius: 6px;
      padding: 20px;
      margin-bottom: 20px;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #E5E7EB;
    }
    .info-row:last-child {
      border-bottom: none;
    }
    .info-label {
      font-weight: 600;
      color: #4B5563;
    }
    .info-value {
      color: #1F2937;
      text-align: right;
    }
    .status-badge {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;
      background-color: ${config.backgroundColor};
      color: ${config.color};
    }
    .notes-box {
      background-color: #FFF7ED;
      border: 1px solid #FED7AA;
      border-radius: 6px;
      padding: 15px;
      margin: 20px 0;
    }
    .notes-box p {
      margin: 0;
      color: #92400E;
      font-size: 14px;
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
      .info-row {
        flex-direction: column;
        gap: 5px;
      }
      .info-value {
        text-align: left;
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
      <!-- Status Update Box -->
      <div class="status-update-box">
        <div class="status-emoji">${config.emoji}</div>
        <h2 class="status-title">${config.title}</h2>
        <p class="status-message">${config.message}</p>
      </div>
      
      <!-- Order Info -->
      <div class="order-info">
        <div class="info-row">
          <span class="info-label">Mã đơn hàng:</span>
          <span class="info-value">#${shortOrderId}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Trạng thái:</span>
          <span class="info-value">
            <span class="status-badge">${config.action}</span>
          </span>
        </div>
      </div>
      
      ${data.notes ? `
      <!-- Notes -->
      <div class="notes-box">
        <p><strong>📝 Ghi chú:</strong> ${data.notes}</p>
      </div>
      ` : ''}
      
      ${data.newStatus === 'DELIVERED' ? `
      <!-- Thank You Message -->
      <div style="text-align: center; padding: 20px; background-color: #F0FDF4; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0; color: #166534; font-size: 15px;">
          🙏 <strong>Cảm ơn bạn đã mua hàng tại BeverageHub!</strong><br>
          Hy vọng bạn hài lòng với sản phẩm của chúng tôi.
        </p>
      </div>
      ` : ''}
      
      ${data.newStatus === 'CANCELLED' ? `
      <!-- Apology Message -->
      <div style="text-align: center; padding: 20px; background-color: #FEF2F2; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0; color: #991B1B; font-size: 15px;">
          Rất tiếc về sự bất tiện này.<br>
          Nếu có thắc mắc, vui lòng liên hệ hotline: <strong>1900-xxxx</strong>
        </p>
      </div>
      ` : ''}
      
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

export function getOrderStatusUpdateEmailSubject(orderId: string, status: string): string {
  const shortOrderId = orderId.substring(0, 8);
  const config = getStatusConfig(status);
  
  return `${config.emoji} ${config.title.replace('Đơn hàng', `Đơn hàng #${shortOrderId}`)}`;
}

