// backend/routes/orderRoutes.js

const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken } = require('../middleware/auth'); 

// Route POST /api/orders (Tạo đơn hàng - đã có)
router.post('/', authenticateToken, orderController.createOrder);

// Route GET /api/orders/user (Lịch sử đơn hàng của User)
router.get('/user', authenticateToken, orderController.getUserOrders); // <--- THÊM ROUTE NÀY
router.delete('/:id', authenticateToken, orderController.cancelUserOrder);
module.exports = router;