# ⚡ QUICK START - BEVERAGEHUB

## 🚀 **CHO MÁY MỚI - 5 PHÚT SETUP**

### **1. Clone & Install (2 phút)**
```bash
# Clone project
git clone <your-repo-url>
cd hethongbannuocgiaikhat

# Install dependencies
npm install
cd fe && npm install && cd ..
```

### **2. Setup Database (2 phút)**
```bash
# Copy .env
cp .env.example .env

# Chỉnh DATABASE_URL trong .env:
# DATABASE_URL="postgresql://user:password@localhost:5432/beveragehub"

# Tạo database và seed
npx prisma migrate dev
# ↑ Lệnh này tự động chạy seed sau khi migrate!
```

### **3. Start Server (1 phút)**
```bash
# Terminal 1: Backend
npm run dev

# Terminal 2: Frontend (tab mới)
cd fe
npm run dev
```

### **4. Login Admin**
```
URL:      http://localhost:3001/login
Email:    admin@beveragehub.local
Password: ChangeMe123!
```

---

## 📦 **DỮ LIỆU CÓ SẴN SAU KHI SEED**

✅ **1 Admin Account**
✅ **60+ Sản Phẩm** (Coca, Pepsi, Red Bull, Sting, Trà, Cà phê...)
✅ **8 Danh Mục** (Nước ngọt, Tăng lực, Nước ép, Nước suối, Trà, Cà phê, Thể thao)

---

## 🔧 **LỖI THƯỜNG GẶP**

### **Database connection failed**
```bash
# Kiểm tra PostgreSQL đã chạy chưa
# Kiểm tra DATABASE_URL trong .env
```

### **Port 3000/3001 already in use**
```bash
# Windows:
netstat -ano | findstr :3000
taskkill /F /PID <PID>

# Linux/Mac:
lsof -ti:3000 | xargs kill -9
```

### **Muốn reset database**
```bash
npx prisma migrate reset
# ↑ Xóa tất cả và seed lại
```

---

## 📚 **TÀI LIỆU CHI TIẾT**

- 📖 [HUONG_DAN_CHAY_DU_AN.txt](../../HUONG_DAN_CHAY_DU_AN.txt) - Hướng dẫn đầy đủ
- 🌱 [SEED_DATABASE_GUIDE.md](./SEED_DATABASE_GUIDE.md) - Hướng dẫn seed database
- 📋 [README.md](../README.md) - Tổng quan project

---

**✨ Chúc bạn code vui vẻ!**

