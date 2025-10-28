# 🔧 HƯỚNG DẪN KHẮC PHỤC LỖI 500

## ❌ VẤN ĐỀ HIỆN TẠI:

Request đang lỗi:
```
GET /api/products?page=1&limit=12&search=C&sortBy=createdAt&sortOrder=desc
→ 500 Internal Server Error
```

## 🎯 GIẢI PHÁP NHANH:

### **Bước 1: XÓA chữ "C" trong ô tìm kiếm**
- Bạn đang gõ "C" trong ô **"Nhập tên sản phẩm..."**
- Xóa hết chữ trong ô tìm kiếm
- Để trống hoặc gõ từ khóa đầy đủ hơn như "coca"

### **Bước 2: Refresh trang**
```
Ctrl + Shift + R
```

### **Bước 3: Kiểm tra Console**
- Mở F12 → Console tab
- Xem có log `[Filter] Search: ...` không
- Xem có lỗi đỏ không

---

## 🔍 PHÂN TÍCH LỖI:

### **Nguyên nhân có thể:**

1. **Database Type Mismatch**
   - `price` trong database là `Decimal`
   - Backend đang so sánh với `string`
   - MySQL không support case-insensitive search tốt

2. **Search query quá ngắn**
   - `search=C` → Tìm tất cả sản phẩm có chữ "C"
   - Có thể gây timeout hoặc lỗi database

3. **Character encoding**
   - Chữ "C" có thể bị encode sai
   - URL encoding không đúng

---

## 🛠️ CÁCH TEST:

### **Test 1: Không search**
```
http://localhost:3001/dashboard/admin/products
→ Để trống ô tìm kiếm
→ Nên hiện 51 sản phẩm
```

### **Test 2: Search với từ đầy đủ**
```
Gõ "coca" thay vì "C"
→ Nên tìm thấy Coca Cola
```

### **Test 3: Test API trực tiếp**
```powershell
# Test không có search
Invoke-WebRequest -Uri "http://localhost:3000/api/products?page=1&limit=12"

# Test với search dài
Invoke-WebRequest -Uri "http://localhost:3000/api/products?page=1&limit=12&search=coca"

# Test với search ngắn (C)
Invoke-WebRequest -Uri "http://localhost:3000/api/products?page=1&limit=12&search=C"
```

---

## ✅ NẾU VẪN LỖI:

1. **Restart Backend**
   ```powershell
   # Stop all node processes
   Get-Process node | Stop-Process -Force
   
   # Start backend
   cd D:\hethongbannuocgiaikhat
   npm run dev
   ```

2. **Check Database Connection**
   ```powershell
   # Test Prisma
   npx prisma studio
   ```

3. **Check Backend Logs**
   - Xem terminal đang chạy backend
   - Tìm dòng `[getProducts] Unexpected error`
   - Chụp màn hình log gửi tôi

---

## 🎯 HÀNH ĐỘNG NGAY:

1. ✅ **XÓA chữ "C" trong ô tìm kiếm**
2. ✅ **Refresh trang (Ctrl + Shift + R)**
3. ✅ **Nếu hiện sản phẩm → OK!**
4. ✅ **Thử gõ "coca" để test tìm kiếm**

---

**💡 LƯU Ý:** Ô tìm kiếm hoạt động real-time, chỉ cần gõ 1 ký tự là nó đã tìm ngay. Nếu gõ "C" thì nó sẽ tìm TẤT CẢ sản phẩm có chữ C (rất nhiều), có thể gây chậm hoặc lỗi!

