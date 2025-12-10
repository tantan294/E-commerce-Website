// backend/routes/adminRoutes.js

const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// Middleware chung cho tất cả route Admin
router.use(authenticateToken, authorizeRole(['admin']));

// Quản lý Đơn hàng
router.get('/orders', adminController.getAllOrders);
router.put('/orders/:id/status', adminController.updateOrderStatus);

// Thống kê
router.get('/stats/revenue', adminController.getRevenueStats);

module.exports = router;