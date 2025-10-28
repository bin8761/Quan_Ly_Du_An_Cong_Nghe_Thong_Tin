# 📚 BeverageHub Documentation

Chào mừng đến với tài liệu dự án **BeverageHub** - Hệ thống bán nước giải khát!

---

## 🚀 Bắt đầu nhanh

### Cho người mới
- **[Quick Start Guide](./guides/QUICK_START.md)** - Setup dự án trong 5 phút
- **[Seed Database Guide](./guides/SEED_DATABASE_GUIDE.md)** - Hướng dẫn seed dữ liệu mẫu
- **[Troubleshooting](./guides/TROUBLESHOOTING.md)** - Xử lý lỗi thường gặp

---

## 📖 Tài liệu tính năng

### 🔐 Authentication (Xác thực)
- [Authentication Overview](./features/authentication/auth.md)
- [Authentication Configuration](./features/authentication/authentication-config.md)
- [Auth Runbook](./features/authentication/auth-runbook.md)
- [Authentication Task](./features/authentication/authentication.md)
- [TDD Authentication](./features/authentication/tdd-authentication.md)

### 📦 Product Management (Quản lý sản phẩm)
- [Product Management](./features/product-management/product-management.md)
- [Product Management TDD](./features/product-management/product-management-tdd.md)

### 🛒 Order Management (Quản lý đơn hàng)
- [Order Tracking Guide](./features/order-management/ORDER_TRACKING_GUIDE.md)
- [Order Cancellation Guide](./features/order-management/ORDER_CANCELLATION_GUIDE.md)
- [Order Status Protection](./features/order-management/ORDER_STATUS_PROTECTION.md)

---

## 📧 Email System

- [Order Confirmation Email Guide](./email/ORDER_CONFIRMATION_EMAIL_GUIDE.md)
- [Order Status Update Email Guide](./email/ORDER_STATUS_UPDATE_EMAIL_GUIDE.md)
- [Quick Test Order Email](./email/QUICK_TEST_ORDER_EMAIL.md)

---

## 🛠️ Development (Phát triển)

- [Project Overview](./development/overview.md)
- [TODO List](./development/TODO.md)
- [Database Migrations](./development/migrations.md)
- [Debug Sorting](./development/DEBUG_SORTING.md)
- [Auth Service Checklist](./development/auth-service-checklist-example.md)
- [Code Splitting Optimization](./development/CODE_SPLITTING_OPTIMIZATION.md) 🆕 ⚡

---

## 📂 Cấu trúc thư mục

```
docs/
├── README.md                       ← Bạn đang ở đây
│
├── guides/                         ← Hướng dẫn cơ bản
│   ├── QUICK_START.md
│   ├── SEED_DATABASE_GUIDE.md
│   └── TROUBLESHOOTING.md
│
├── features/                       ← Tài liệu tính năng chi tiết
│   ├── authentication/
│   ├── product-management/
│   └── order-management/
│
├── email/                          ← Email templates & guides
│   ├── ORDER_CONFIRMATION_EMAIL_GUIDE.md
│   ├── ORDER_STATUS_UPDATE_EMAIL_GUIDE.md
│   └── QUICK_TEST_ORDER_EMAIL.md
│
└── development/                    ← Tài liệu phát triển
    ├── TODO.md
    ├── overview.md
    ├── migrations.md
    ├── DEBUG_SORTING.md
    ├── auth-service-checklist-example.md
    └── CODE_SPLITTING_OPTIMIZATION.md  ← 🆕 Tối ưu performance
```

---

## 🎯 Tech Stack

### Backend
- Node.js 18+ + TypeScript
- Express.js 5
- MySQL + Prisma ORM
- Redis + BullMQ (Email Queue)
- JWT Authentication
- Zod Validation
- Winston Logger
- Nodemailer

### Frontend
- React 18 + TypeScript
- Vite
- React Router v6
- Zustand (State Management)
- Axios + React Query
- Tailwind CSS + Headless UI

---

## 📞 Liên hệ & Hỗ trợ

Nếu bạn gặp vấn đề hoặc có câu hỏi:
1. Xem [Troubleshooting Guide](./guides/TROUBLESHOOTING.md)
2. Kiểm tra [TODO List](./development/TODO.md) để biết tính năng đang phát triển
3. Đọc các guide liên quan trong thư mục `features/`

---

**Happy Coding! 🚀**

*Last updated: 28/10/2025*

