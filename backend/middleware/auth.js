// backend/middleware/auth.js
const jwt = require('jsonwebtoken');

// --- Middleware 1: Xác thực Token (Authentication) ---
exports.authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    // Lấy token từ header "Bearer TOKEN_STRING"
    const token = authHeader && authHeader.split(' ')[1]; 

    if (token == null) return res.sendStatus(401); // Không có token

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403); // Token không hợp lệ/hết hạn
        req.user = user; // Lưu thông tin user (id, role) từ token
        next();
    });
};

// --- Middleware 2: Ủy quyền (Authorization) ---
exports.authorizeRole = (roles) => (req, res, next) => {
    // req.user được gắn từ authenticateToken
    if (!roles.includes(req.user.role)) {
        // Nếu role của user không nằm trong mảng roles (ví dụ: ['admin'])
        return res.status(403).json({ message: 'Access denied: Insufficient permissions.' });
    }
    next();
};