# 🐛 DEBUG HƯỚNG DẪN - SẮP XẾP KHÔNG HOẠT ĐỘNG

## ❌ VẤN ĐỀ:
4 options sắp xếp KHÔNG hoạt động:
- ❌ Tên A-Z
- ❌ Tên Z-A  
- ❌ Giá thấp → cao
- ❌ Giá cao → thấp

2 options hoạt động:
- ✅ Mới nhất
- ✅ Cũ nhất

---

## 🔍 CÁCH DEBUG:

### **Bước 1: Refresh trang**
```
Ctrl + Shift + R
```

### **Bước 2: Mở Console (F12)**
```
F12 → Tab "Console" → Xóa log cũ (Ctrl + L)
```

### **Bước 3: Chọn "Tên A-Z"**
Click vào dropdown "Sắp xếp" → Chọn **"Tên A-Z"**

### **Bước 4: Xem Console Log**

**Nếu hoạt động ĐÚNG, bạn sẽ thấy:**
```javascript
[Sort] User selected: name-asc
[Sort] Current sortBy: "name-asc"
[applyFilters] Called with sortBy: name-asc
[Sort] Sorted by name A-Z. First 3: ["7Up 330ml", "Aquafina 500ml", "Aquafina 1.5L"]
[Filter] Search: "", Category: "", SortBy: "name-asc", Products: 51/51
```

**Nếu KHÔNG hoạt động, bạn có thể thấy:**

**Trường hợp 1: State không update**
```javascript
[Sort] User selected: name-asc
[Sort] Current sortBy: "newest"  ← VẪN LÀ "newest"!
[applyFilters] Called with sortBy: newest
```
→ **Nguyên nhân:** State `sortBy` không update  
→ **Giải pháp:** React batching issue, cần force update

**Trường hợp 2: applyFilters không được gọi**
```javascript
[Sort] User selected: name-asc
[Sort] Current sortBy: "name-asc"
// ... KHÔNG CÓ LOG [applyFilters] ...
```
→ **Nguyên nhân:** `useEffect` không trigger  
→ **Giải pháp:** Dependencies sai

**Trường hợp 3: Switch case không match**
```javascript
[Sort] User selected: name-asc
[Sort] Current sortBy: "name-asc"
[applyFilters] Called with sortBy: name-asc
// ... KHÔNG CÓ LOG [Sort] Sorted by name A-Z ...
[Filter] Search: "", Category: "", SortBy: "name-asc", Products: 51/51
```
→ **Nguyên nhân:** Case `'name-asc'` không được xử lý  
→ **Giải pháp:** Check switch statement

**Trường hợp 4: Sort nhưng UI không update**
```javascript
[Sort] User selected: name-asc
[Sort] Current sortBy: "name-asc"
[applyFilters] Called with sortBy: name-asc
[Sort] Sorted by name A-Z. First 3: ["7Up 330ml", "Aquafina 500ml", ...]
[Filter] Search: "", Category: "", SortBy: "name-asc", Products: 51/51
// ← Log đúng, nhưng trang web không thay đổi!
```
→ **Nguyên nhân:** `filteredProducts` state không update hoặc React không re-render  
→ **Giải pháp:** Check `setFilteredProducts` call

---

## 📸 YÊU CẦU:

### **Hãy làm các bước sau và chụp màn hình Console:**

1. **Test "Tên A-Z":**
   - Chọn dropdown → "Tên A-Z"
   - Chụp Console (phần có log `[Sort]`)
   - Xem sản phẩm đầu tiên trên trang có phải **7Up** không?

2. **Test "Giá thấp → cao":**
   - Chọn dropdown → "Giá thấp → cao"
   - Chụp Console
   - Xem sản phẩm đầu tiên có giá **12,000đ** không?

3. **So sánh với "Mới nhất":**
   - Chọn dropdown → "Mới nhất" (hoạt động)
   - Chụp Console
   - So sánh log với "Tên A-Z"

---

## 🔧 GIẢI PHÁP DỰ KIẾN:

### **Nếu state không update:**
```typescript
// Có thể cần force update bằng cách:
const [, forceUpdate] = useReducer(x => x + 1, 0)

// Trong onChange:
onChange={(e) => {
  setSortBy(e.target.value as any)
  forceUpdate() // Force re-render
}}
```

### **Nếu useEffect không trigger:**
```typescript
// Check dependencies:
useEffect(() => {
  console.log('Effect triggered, sortBy:', sortBy)
  applyFilters()
}, [applyFilters]) // ← Đảm bảo có applyFilters

// Và applyFilters có đủ dependencies:
const applyFilters = useCallback(() => {
  // ...
}, [products, searchTerm, categoryFilter, minPrice, maxPrice, sortBy, normalizeText])
//  ↑ Đảm bảo có sortBy trong dependencies
```

### **Nếu switch case không match:**
```typescript
// Kiểm tra giá trị sortBy có đúng type không:
console.log('sortBy type:', typeof sortBy)
console.log('sortBy value:', sortBy)
console.log('Match name-asc?', sortBy === 'name-asc')
```

---

## 📋 CHECKLIST DEBUG:

- [ ] Mở Console (F12)
- [ ] Xóa log cũ (Ctrl + L)
- [ ] Chọn "Tên A-Z"
- [ ] Thấy log `[Sort] User selected: name-asc`
- [ ] Thấy log `[Sort] Current sortBy: "name-asc"`
- [ ] Thấy log `[applyFilters] Called with sortBy: name-asc`
- [ ] Thấy log `[Sort] Sorted by name A-Z. First 3: ...`
- [ ] Thấy log `[Filter] Search: "", Category: "", SortBy: "name-asc", Products: ...`
- [ ] Trang web hiển thị **7Up** ở đầu tiên

---

## 🚨 GỬI CHO TÔI:

**Chụp màn hình Console** với các log khi bạn:
1. Chọn "Tên A-Z"
2. Chọn "Giá thấp → cao"

Tôi sẽ xem log và tìm ra vấn đề chính xác!

---

## 💡 LƯU Ý:

- Console PHẢI hiển thị log đầy đủ như trên
- Nếu thiếu bất kỳ log nào → Có bug
- Nếu có đủ log nhưng UI không đổi → Bug React render
- Nếu không có log `[Sort] User selected:` → Dropdown không hoạt động

