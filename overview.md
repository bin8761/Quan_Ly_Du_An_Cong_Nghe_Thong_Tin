# BeverageHub Project Overview

## Project Structure
```
beveragehub/
├── src/
│   ├── routes/            - Express route definitions (API + rendered pages)
│   ├── controllers/       - Request handlers coordinating service logic
│   ├── services/          - Business logic for products, carts, orders, reports
│   ├── repositories/      - Data access layer using Prisma client
│   ├── models/            - Shared domain models/types
│   ├── views/             - EJS templates for server-rendered pages
│   └── utils/             - Helpers (auth, validation, logging, mail, etc.)
├── prisma/
│   ├── schema.prisma      - MySQL schema definitions
│   └── seed.ts            - Seed script for reference data
├── public/                - Static assets (images, CSS, JS)
├── tests/                 - Jest/Vitest test suites
├── scripts/               - CLI utilities (migrations, report exports…)
├── .env.example           - Environment variable template
├── package.json
└── README.md
```

## Key Patterns & Concepts
1. **Layered Monolith (Routes → Controllers → Services → Repositories)**  
   - Controllers validate/serialise requests, call services, format responses.  
   - Services encapsulate business rules (inventory checks, discount calculation).  
   - Repositories isolate Prisma queries to keep data access consistent.

2. **Prisma ORM**  
   - Central schema file with migrations to MySQL via XAMPP.  
   - Generated client injected into repositories; transaction helpers for complex flows.

3. **Validation & Error Handling**  
   - Zod schemas guard incoming payloads at the controller layer.  
   - Custom error classes bubble up to a central Express error middleware with Winston logging.

4. **Authentication & Authorisation**  
   - JWT-based auth; middleware for protected routes.  
   - Role checks (`admin`, `staff`, `customer`) applied in controllers/services.

5. **Templated UI + REST API**  
   - Admin views rendered via EJS; customer storefront có thể dùng EJS hoặc progressive enhancement.  
   - JSON APIs exposed for cart operations và future SPA integration.

6. **Configuration & Environment Management**  
   - `dotenv` loads environment variables; config module chuẩn hoá việc đọc.

## Core Domain Models
- **Product** (`id`, `name`, `category`, `price`, `stock`, `imageUrl`, `status`)  
- **Category** (`id`, `name`, `description`)  
- **InventoryMovement** (`id`, `productId`, `change`, `reason`, `createdAt`)  
- **Customer** (`id`, `fullName`, `email`, `phone`, `addresses`, `passwordHash`, `role`)  
- **Cart / CartItem** (session- or user-bound items pending checkout)  
- **Order** (`id`, `customerId`, `status`, `paymentMethod`, `total`, `discount`, `createdAt`)  
- **OrderItem** (`orderId`, `productId`, `quantity`, `unitPrice`)  
- **Discount / Voucher** (`code`, `type`, `value`, `validFrom`, `validTo`, `usageLimit`)  
- **ReportSnapshot** (optional aggregation tables for caching daily metrics)

## Infrastructure Highlights
1. **Persistence**  
   - MySQL via Prisma client; migrations tracked trong `prisma/migrations`.  
   - Seed script populates categories, sample products, admin user.

2. **Caching/Queues (tương lai)**  
   - Hiện tại không dùng Redis, nhưng kiến trúc cho phép bổ sung để cache session hoặc báo cáo.

3. **Messaging & Notifications**  
   - Email qua nodemailer SMTP cho order confirmation (mở rộng được sang SMS/push).

4. **Logging & Monitoring**  
   - Winston transports cho console/file; middleware log request dạng structured.

5. **Deployment**  
   - Monolithic Node process; MySQL do XAMPP quản lý môi trường dev.  
   - Production cân nhắc PM2/forever, reverse proxy, managed MySQL.

## Key Flows
1. **Product Management (Admin)**  
   Admin mở dashboard inventory → controller render EJS view product list →  
   CRUD action gửi payload (Zod validate) → service cập nhật stock qua repository →  
   Thành công hiển thị flash message và ghi log.

2. **Customer Checkout**  
   Khách duyệt storefront → thêm sản phẩm vào cart →  
   Checkout form thu thập địa chỉ + payment → service tính tổng, discount →  
   Order & order items lưu trong transaction → inventory giảm →  
   Gửi email xác nhận, trả về order summary.

3. **Order Fulfilment**  
   Staff dashboard hiển thị đơn theo trạng thái → staff cập nhật status (e.g. “Shipping”) →  
   Controller kiểm tra hợp lệ → service ghi nhận lịch sử, kích hoạt email nếu cần.

4. **Reporting**  
   Job đêm hoặc manual aggregate order → lưu doanh thu ngày, top seller, cảnh báo stock →  
   Trang báo cáo admin truy vấn dữ liệu aggregate.

## Getting Started Tips
- Copy `.env.example` thành `.env`, cấu hình credential MySQL (XAMPP).  
- Chạy `npm install`, `npx prisma migrate dev`, `npm run seed`.  
- Start dev server với `npm run dev` (nodemon).  
- Xem routing tại `src/routes`, đối chiếu controller/service để hiểu flow.  
- Dùng Postman/Thunder Client test API (`/api/products`, `/api/orders`).  
- Chạy test qua `npm test`; thêm test mới trong `tests/`.

## Important Dependencies
- **Runtime:** Node.js 20+, TypeScript  
- **Web:** Express 4, EJS  
- **ORM/DB:** Prisma, MySQL (XAMPP)  
- **Validation:** Zod  
- **Auth:** jsonwebtoken, bcrypt  
- **Logging:** Winston, morgan  
- **Utilities:** dotenv, nodemailer  
- **Tooling:** ESLint, Prettier, Jest/Vitest, ts-node-dev/nodemon  
- **Future Integrations:** payment SDK (MoMo/VNPay/Stripe) được abstract sẵn ở service layer
