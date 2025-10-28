# BeverageHub Frontend

Frontend cho hệ thống bán nước giải khát BeverageHub được xây dựng với React + TypeScript + Vite.

## 🚀 Tính năng

### Authentication
- ✅ Đăng ký/Đăng nhập với validation
- ✅ Quên mật khẩu/Reset mật khẩu
- ✅ Đổi mật khẩu (authenticated users)
- ✅ JWT token management với auto-refresh
- ✅ Protected routes với role-based access

### User Management
- ✅ Profile management
- ✅ Role-based navigation (Admin/Customer)
- ✅ Responsive design

### Admin Features
- ✅ Admin dashboard
- ✅ User management (view users, unlock accounts)
- ✅ Audit logs viewer
- ✅ System information

## 🛠️ Tech Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Forms**: React Hook Form + Zod validation
- **Styling**: Tailwind CSS
- **Icons**: Heroicons
- **UI Components**: Headless UI

## 📁 Cấu trúc dự án

```
fe/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable components
│   │   ├── auth/          # Authentication components
│   │   ├── common/        # Common UI components
│   │   └── layout/        # Layout components
│   ├── pages/             # Page components
│   │   ├── auth/          # Authentication pages
│   │   ├── admin/         # Admin pages
│   │   └── customer/      # Customer pages
│   ├── services/          # API services
│   ├── store/             # Zustand stores
│   ├── types/             # TypeScript types
│   ├── utils/             # Utility functions
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # App entry point
│   └── index.css          # Global styles
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## 🚀 Setup và chạy

### 1. Cài đặt dependencies

```bash
cd fe
npm install
```

### 2. Cấu hình environment

Tạo file `.env.local` từ `.env.local.example`:

```bash
cp .env.local.example .env.local
```

Cập nhật các biến môi trường trong `.env.local`:

```env
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=BeverageHub
VITE_APP_VERSION=1.0.0
```

### 3. Chạy development server

```bash
npm run dev
```

Frontend sẽ chạy tại `http://localhost:3001`

### 4. Build cho production

```bash
npm run build
```

Files build sẽ được tạo trong thư mục `dist/`

## 🔧 Development

### Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript type checking
```

### API Integration

Frontend giao tiếp với backend qua các endpoints:

- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/logout` - Đăng xuất
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/forgot-password` - Quên mật khẩu
- `POST /api/auth/reset-password` - Reset mật khẩu
- `PATCH /api/auth/change-password` - Đổi mật khẩu

### State Management

Sử dụng Zustand cho state management:

- `authStore` - Quản lý authentication state
- Auto-persist authentication state vào localStorage
- Auto-refresh token khi cần thiết

### Routing

- Public routes: `/login`, `/register`, `/forgot-password`, `/reset-password/:token`
- Protected routes: `/`, `/profile`, `/change-password`
- Admin routes: `/admin`, `/admin/users`, `/admin/audit-logs`

### Styling

- Tailwind CSS cho styling
- Custom CSS classes trong `src/index.css`
- Responsive design với mobile-first approach

## 🔐 Authentication Flow

1. User đăng nhập → Nhận access token + refresh token
2. Access token được lưu trong store và localStorage
3. Mỗi API request tự động thêm Bearer token
4. Khi access token hết hạn → Tự động refresh
5. Khi refresh token hết hạn → Redirect về login

## 🎨 UI Components

### Common Components
- `LoadingSpinner` - Loading indicator
- `ProtectedRoute` - Route protection với role checking

### Layout Components
- `Layout` - Main layout wrapper
- `Header` - Top navigation
- `Sidebar` - Side navigation

### Auth Components
- `LoginPage` - Đăng nhập
- `RegisterPage` - Đăng ký
- `ForgotPasswordPage` - Quên mật khẩu
- `ResetPasswordPage` - Reset mật khẩu

### Customer Pages
- `HomePage` - Trang chủ
- `ProfilePage` - Thông tin cá nhân
- `ChangePasswordPage` - Đổi mật khẩu

### Admin Pages
- `AdminDashboard` - Dashboard quản trị
- `AdminUsers` - Quản lý users
- `AdminAuditLogs` - Xem audit logs

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Responsive navigation với mobile menu
- Touch-friendly interfaces

## 🔧 Customization

### Colors
Chỉnh sửa màu sắc trong `tailwind.config.js`:

```javascript
colors: {
  primary: {
    50: '#eff6ff',
    // ... other shades
  }
}
```

### Fonts
Font Inter được load từ Google Fonts trong `index.html`

### Icons
Sử dụng Heroicons, có thể thay thế bằng Lucide React

## 🚀 Deployment

### Build
```bash
npm run build
```

### Deploy
Copy thư mục `dist/` lên web server (Nginx, Apache, etc.)

### Environment Variables
Đảm bảo cấu hình đúng `VITE_API_URL` cho production

## 🐛 Troubleshooting

### Common Issues

1. **API connection failed**
   - Kiểm tra `VITE_API_URL` trong `.env.local`
   - Đảm bảo backend đang chạy tại địa chỉ đó

2. **Authentication not working**
   - Kiểm tra localStorage có data không
   - Kiểm tra network tab trong DevTools

3. **Build errors**
   - Chạy `npm run type-check` để kiểm tra TypeScript errors
   - Kiểm tra import paths

### Development Tips

- Sử dụng React DevTools để debug state
- Sử dụng Network tab để debug API calls
- Sử dụng Console để debug JavaScript errors

## 📝 TODO

- [ ] Implement API integration cho admin features
- [ ] Add error boundaries
- [ ] Add loading states cho all pages
- [ ] Add toast notifications
- [ ] Add dark mode support
- [ ] Add internationalization (i18n)
- [ ] Add unit tests
- [ ] Add E2E tests với Playwright

## 📄 License

ISC License