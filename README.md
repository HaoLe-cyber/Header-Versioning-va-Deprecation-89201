# Header Versioning và Deprecation (PTIT - K24 - AI Integration)

Mã nguồn minh họa kỹ thuật **Header Versioning** (Quản lý phiên bản API qua Request Header) và chiến lược **Deprecation** (Khai tử API v1 theo chuẩn RFC HTTP) trong Express.js.

---

## 1. Yêu cầu môi trường
- **Node.js**: `>= 14.x`
- **npm**: `>= 6.x`

---

## 2. Hướng dẫn cài đặt và chạy ứng dụng

### Bước 1: Cài đặt dependencies
Mở terminal tại thư mục dự án và chạy:
```bash
npm install
```

### Bước 2: Khởi chạy Server
```bash
npm start
```
Server sẽ chạy mặc định tại cổng `3000`: `http://localhost:3000`.

---

## 3. Cách kiểm tra và Thử nghiệm API

Bạn có thể dùng `curl`, Postman hoặc Hoppscotch để gửi request.

### Case 1: Gọi API Version 1 (Deprecated)
Gửi header `X-API-Version: v1` để gọi phiên bản cũ.

```bash
curl -i -H "X-API-Version: v1" http://localhost:3000/api/users/101
```

**Kết quả mong đợi:**
- **Response Status**: `200 OK`
- **Response Headers bao gồm thông tin Deprecation**:
  - `Deprecation: true`
  - `Sunset: Wed, 31 Dec 2025 23:59:59 GMT`
  - `Link: <https://api.example.com/docs/migration/v1-to-v2>; rel="deprecation"; type="text/html"`
  - `Warning: 299 - "API v1 is deprecated..."`
- **Response Body (Cấu trúc v1)**:
  ```json
  {
    "id": 101,
    "name": "Nguyễn Văn Thành",
    "email": "thanh.nv@ptit.edu.vn"
  }
  ```

---

### Case 2: Gọi API Version 2 (Current Version)
Gửi header `X-API-Version: v2` hoặc không gửi header (mặc định sẽ chọn v2).

```bash
curl -i -H "X-API-Version: v2" http://localhost:3000/api/users/101
```

**Kết quả mong đợi:**
- **Response Headers**: Không có các header cảnh báo deprecation.
- **Response Body (Cấu trúc v2 phong phú hơn)**:
  ```json
  {
    "id": 101,
    "nameDetails": {
      "firstName": "Thành",
      "lastName": "Nguyễn Văn",
      "displayName": "Nguyễn Văn Thành"
    },
    "contact": {
      "email": "thanh.nv@ptit.edu.vn"
    },
    "role": "AI Engineer",
    "meta": {
      "createdAt": "2024-01-15T08:00:00Z",
      "apiVersion": "v2"
    }
  }
  ```

---

### Case 3: Truyền Version không hợp lệ
```bash
curl -i -H "X-API-Version: v99" http://localhost:3000/api/users/101
```

**Kết quả mong đợi:**
- **Response Status**: `400 Bad Request`

---

## 4. Giải thích kiến trúc và Code

1. **Header Versioning vs URI Versioning**:
   - Thay vì đổi URI thành `/api/v1/users` hay `/api/v2/users`, chúng ta giữ nguyên đường dẫn `/api/users` và sử dụng HTTP Header (`X-API-Version` hoặc `Accept-Version`). Giúp URI tuân thủ đúng nguyên lý REST (mỗi URI định danh cho một Resource độc lập, phiên bản chỉ là hình thức thể hiện presentation/representation).

2. **Các HTTP Headers tiêu chuẩn cho Deprecation**:
   - `Deprecation`: Thông báo API này đã bị xem là cũ/lỗi thời (RFC 8594).
   - `Sunset`: Thời điểm chính thức ngừng hỗ trợ API (Tắt server v1). Giúp các client chủ động nâng cấp trước mốc thời gian này.
   - `Link`: Chỉ hướng dẫn (Migration Guide) giúp phía client biết cách chuyển đổi sang v2.
   - `Warning`: Hiển thị thông báo dạng văn bản cho lập trình viên khi gọi API qua các công cụ client.