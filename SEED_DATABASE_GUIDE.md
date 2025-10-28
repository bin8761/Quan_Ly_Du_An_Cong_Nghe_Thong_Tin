# 🌊 HƯỚNG DẪN SEED DATABASE - BEVERAGEHUB

## 📋 **MỤC LỤC**
1. [Giới thiệu](#giới-thiệu)
2. [Dữ liệu được seed](#dữ-liệu-được-seed)
3. [Cách chạy seed](#cách-chạy-seed)
4. [Xử lý lỗi](#xử-lý-lỗi)
5. [Reset database](#reset-database)

---

## 🎯 **GIỚI THIỆU**

File seed (`prisma/seed.ts`) tự động tạo dữ liệu mẫu cho database, bao gồm:
- ✅ **1 tài khoản Admin** mặc định
- ✅ **60+ sản phẩm** nước giải khát đa dạng
- ✅ **8 danh mục** sản phẩm

---

## 📦 **DỮ LIỆU ĐƯỢC SEED**

### **1. Tài khoản Admin**
```
Email:    admin@beveragehub.local
Password: ChangeMe123!
Role:     ADMIN
```

⚠️ **LƯU Ý:** Đổi mật khẩu ngay sau khi đăng nhập lần đầu!

### **2. Sản phẩm (60+ sản phẩm)**

#### **🥤 Nước Ngọt (SOFT_DRINK) - 10 sản phẩm**
- Coca Cola (330ml, 1.5L)
- Pepsi (330ml, 1.5L)
- Sprite (330ml, 1.5L)
- Fanta Cam, 7Up, Mirinda, Schweppes Soda

#### **⚡ Nước Tăng Lực (ENERGY_DRINK) - 7 sản phẩm**
- Red Bull (250ml, 330ml, Plus)
- Sting (Dâu, Vàng)
- Monster Energy
- Number 1

#### **🍊 Nước Ép (JUICE) - 7 sản phẩm**
- Cam (330ml, 1L)
- Táo, Nho, Dứa
- Dưa Hấu, Cà Rốt

#### **💧 Nước Suối (WATER) - 7 sản phẩm**
- Aquafina (500ml, 1.5L)
- Lavie (500ml, 1.5L)
- Vĩnh Hảo (500ml, 1.5L)
- Dasani

#### **🍵 Trà (TEA) - 6 sản phẩm**
- Không Độ (Trà Xanh, Đào, Vải)
- Tea+ Ô Long
- Lipton (Chanh, Đào)

#### **☕ Cà Phê (COFFEE) - 6 sản phẩm**
- Highlands Coffee Sữa Đá
- Vinacafe (Đen, Sữa Nóng, Sữa Đá)
- Nescafe (Cappuccino, Latte)

#### **🏃 Nước Thể Thao (SPORTS_DRINK) - 8 sản phẩm**
- Gatorade (Cam, Xanh)
- Powerade (Xanh, Đỏ)
- Revive (Chanh Muối, Chanh Dây)
- Aquarius, Pocari Sweat

---

## 🚀 **CÁCH CHẠY SEED**

### **Cách 1: Chạy seed đơn giản (Khuyến nghị)**

```bash
npm run prisma:seed
```

### **Cách 2: Reset database và seed lại**

```bash
# Xóa toàn bộ database và tạo lại
npx prisma migrate reset

# Lệnh trên sẽ tự động:
# 1. Xóa database
# 2. Tạo lại database
# 3. Chạy tất cả migrations
# 4. Chạy seed
```

### **Cách 3: Chạy seed thủ công**

```bash
# Compile và chạy file seed
npx ts-node --compiler-options '{"module":"CommonJS","esModuleInterop":true}' prisma/seed.ts
```

---

## 📝 **OUTPUT MẪU KHI CHẠY SEED**

```
═══════════════════════════════════════════════════
       🌊 BEVERAGEHUB - DATABASE SEEDING 🌊        
═══════════════════════════════════════════════════

[seed] 👤 Seeding default admin account...
[seed] Default admin account created.
[seed] ✓ Admin email: admin@beveragehub.local
[seed] ✓ Admin password: ChangeMe123!
[seed] ⚠️  Please change the password after first login!

[seed] 🥤 Seeding products...
[seed] ✓ Created: Coca Cola 330ml
[seed] ✓ Created: Coca Cola 1.5L
[seed] ✓ Created: Pepsi 330ml
... (60+ sản phẩm)
[seed] Product seeding completed: 60 created, 0 already existed.
[seed] Total products in database: 60

═══════════════════════════════════════════════════
            ✅ SEEDING COMPLETED!                  
═══════════════════════════════════════════════════
```

---

## 🔧 **XỬ LÝ LỖI**

### **Lỗi 1: "Cannot find module 'ts-node'"**

```bash
# Cài đặt ts-node
npm install -D ts-node
```

### **Lỗi 2: "Database does not exist"**

```bash
# Tạo database
npx prisma migrate dev
```

### **Lỗi 3: "Seed already executed"**

Không vấn đề gì! Seed script sẽ:
- ✅ Kiểm tra admin đã tồn tại → Bỏ qua
- ✅ Kiểm tra sản phẩm đã tồn tại → Bỏ qua
- ✅ Chỉ tạo dữ liệu mới nếu chưa có

### **Lỗi 4: "Port 3000 already in use"**

```bash
# Dừng process đang chạy
# Windows:
netstat -ano | findstr :3000
taskkill /F /PID <PID>

# Linux/Mac:
lsof -ti:3000 | xargs kill -9
```

---

## 🔄 **RESET DATABASE (XÓA TẤT CẢ DỮ LIỆU)**

### **⚠️ CẢNH BÁO: Lệnh này sẽ XÓA TẤT CẢ dữ liệu!**

```bash
# Reset toàn bộ database
npx prisma migrate reset

# Hoặc chỉ xóa dữ liệu (giữ cấu trúc)
npx prisma db push --force-reset
```

### **Khi nào cần reset?**
- ❌ Test migration mới
- ❌ Database bị lỗi
- ❌ Muốn làm mới hoàn toàn
- ❌ Chuyển sang máy mới

---

## 📊 **KIỂM TRA DỮ LIỆU SAU KHI SEED**

### **Cách 1: Dùng Prisma Studio**

```bash
npm run prisma:studio
```

Mở trình duyệt tại: http://localhost:5555

### **Cách 2: Đăng nhập vào Admin**

1. Khởi động backend:
```bash
npm run dev
```

2. Khởi động frontend:
```bash
cd fe
npm run dev
```

3. Đăng nhập với:
   - Email: `admin@beveragehub.local`
   - Password: `ChangeMe123!`

4. Vào **Dashboard** → **Quản lý Sản phẩm** để xem danh sách sản phẩm

---

## 🎯 **SỬ DỤNG SEED KHI CHUYỂN MÁY MỚI**

### **Bước 1: Clone project**
```bash
git clone <your-repo-url>
cd hethongbannuocgiaikhat
```

### **Bước 2: Cài đặt dependencies**
```bash
npm install
cd fe && npm install && cd ..
```

### **Bước 3: Setup database**
```bash
# Copy file .env.example sang .env và cấu hình DATABASE_URL
cp .env.example .env

# Tạo database và chạy migrations
npx prisma migrate dev

# Seed sẽ tự động chạy sau migrate!
# Hoặc chạy thủ công:
npm run prisma:seed
```

### **Bước 4: Khởi động**
```bash
# Terminal 1: Backend
npm run dev

# Terminal 2: Frontend
cd fe && npm run dev
```

---

## 🌐 **CUSTOM ADMIN ACCOUNT**

Bạn có thể tùy chỉnh admin account bằng biến môi trường:

```env
# File .env
SEED_ADMIN_EMAIL=admin@yourcompany.com
SEED_ADMIN_PASSWORD=YourStrongPassword123!
SEED_ADMIN_NAME=Your Company Admin
SEED_ADMIN_PHONE=0123456789
```

Sau đó chạy:
```bash
npx prisma migrate reset
```

---

## 📞 **HỖ TRỢ**

Nếu gặp vấn đề:
1. Kiểm tra file `.env` đã đúng chưa
2. Kiểm tra PostgreSQL đã chạy chưa
3. Kiểm tra `DATABASE_URL` trong `.env`
4. Xem log chi tiết khi chạy seed

---

## ✅ **CHECKLIST SAU KHI SEED**

- [ ] Admin account đã được tạo
- [ ] Đăng nhập thành công với admin
- [ ] Có 60+ sản phẩm trong database
- [ ] Frontend hiển thị đúng sản phẩm
- [ ] Đã đổi mật khẩu admin mặc định

---

**🎉 Chúc bạn sử dụng thành công!**

