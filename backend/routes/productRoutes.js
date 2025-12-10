// backend/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// --- Public Routes ---
// Lấy danh sách sản phẩm (Bất kỳ ai cũng xem được)
router.get('/', productController.getAllProducts); 
// Lấy chi tiết sản phẩm
router.get('/:id', productController.getProductById);

// --- Admin Routes (Cần bảo vệ) ---
// Thêm sản phẩm
router.post('/', authenticateToken, authorizeRole(['admin']), productController.createProduct);
// Cập nhật sản phẩm
router.put('/:id', authenticateToken, authorizeRole(['admin']), productController.updateProduct);
// Xóa sản phẩm
router.delete('/:id', authenticateToken, authorizeRole(['admin']), productController.deleteProduct);

module.exports = router;