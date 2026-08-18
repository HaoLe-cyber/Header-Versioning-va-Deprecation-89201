/**
 * PTIT - K24 - AI Integration
 * Session 02: Header Versioning & Deprecation Strategy
 * 
 * File: server.js
 * Mô tả: Minh họa chiến lược quản lý phiên bản API bằng Request Header 
 *        và đánh dấu Deprecation (ngừng hỗ trợ) bằng Response Header tuân theo chuẩn RFC.
 */

const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

/**
 * Middleware: Handling API Versioning via Header & Injecting Deprecation Headers
 * 
 * Đọc header `X-API-Version` hoặc `Accept-Version` từ Request.
 * Tùy thuộc vào version:
 * - v1: Đánh dấu Deprecated bằng các header chuẩn RFC (Deprecation, Sunset, Link, Warning).
 * - v2: Phiên bản hiện tại (Current stable version).
 * - Khác: Trả về lỗi 400 Bad Request nếu version không hợp lệ.
 */
const apiVersioningMiddleware = (req, res, next) => {
  // Lấy version từ custom header 'X-API-Version' hoặc header tiêu chuẩn 'Accept-Version'
  const requestedVersion = req.headers['x-api-version'] || req.headers['accept-version'] || 'v2';

  const normalizedVersion = requestedVersion.toString().toLowerCase().trim();

  switch (normalizedVersion) {
    case 'v1':
    case '1.0':
      req.apiVersion = 'v1';

      // 1. RFC 8594: Header Deprecation xác nhận API này đã lỗi thời
      res.setHeader('Deprecation', 'true');

      // 2. RFC 8594: Header Sunset quy định thời điểm chính thức ngắt kết nối API v1
      res.setHeader('Sunset', 'Wed, 31 Dec 2025 23:59:59 GMT');

      // 3. Header Link trỏ tới tài liệu hướng dẫn nâng cấp (Migration Guide)
      res.setHeader('Link', '<https://api.example.com/docs/migration/v1-to-v2>; rel="deprecation"; type="text/html"');

      // 4. RFC 7234: Header Warning bổ sung thông tin cảnh báo dạng human-readable
      res.setHeader('Warning', '299 - "API v1 is deprecated and will be removed on 2025-12-31. Please migrate to v2."');
      break;

    case 'v2':
    case '2.0':
      req.apiVersion = 'v2';
      break;

    default:
      // Trường hợp request yêu cầu version không được hỗ trợ
      return res.status(400).json({
        error: 'Unsupported API Version',
        message: `Version '${requestedVersion}' không được hỗ trợ. Các phiên bản hợp lệ: v1 (deprecated), v2 (current).`,
        supportedVersions: ['v1', 'v2']
      });
  }

  next();
};

// Áp dụng Middleware cho toàn bộ các route bắt đầu với /api
app.use('/api', apiVersioningMiddleware);

// Cơ sở dữ liệu mẫu (Mock DB)
const usersDb = {
  '101': {
    id: 101,
    firstName: 'Thành',
    lastName: 'Nguyễn Văn',
    email: 'thanh.nv@ptit.edu.vn',
    role: 'AI Engineer',
    createdAt: '2024-01-15T08:00:00Z'
  }
};

/**
 * Route: GET /api/users/:id
 * Minh họa sự khác biệt trong Data Format giữa v1 và v2
 */
app.get('/api/users/:id', (req, res) => {
  const userId = req.params.id;
  const user = usersDb[userId];

  if (!user) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Không tìm thấy người dùng với ID ${userId}`
    });
  }

  // --- Phản hồi cho API Version 1 (Deprecated) ---
  if (req.apiVersion === 'v1') {
    return res.json({
      id: user.id,
      name: `${user.lastName} ${user.firstName}`, // v1 gộp họ tên
      email: user.email
    });
  }

  // --- Phản hồi cho API Version 2 (Current Stable) ---
  return res.json({
    id: user.id,
    nameDetails: {
      firstName: user.firstName,
      lastName: user.lastName,
      displayName: `${user.lastName} ${user.firstName}`
    },
    contact: {
      email: user.email
    },
    role: user.role,
    meta: {
      createdAt: user.createdAt,
      apiVersion: 'v2'
    }
  });
});

// Khởi chạy server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`Server đang chạy tại: http://localhost:${PORT}`);
  console.log(`Thử nghiệm Header Versioning & Deprecation qua cURL/Postman`);
  console.log(`====================================================`);
});