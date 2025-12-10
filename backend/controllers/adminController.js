// backend/controllers/adminController.js

const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');
const { Sequelize, Op } = require('sequelize'); // Cần Op cho các truy vấn phức tạp

// API GET /api/admin/orders
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            // Lấy cả chi tiết người dùng và items của đơn hàng
            include: [{ all: true, nested: true }], 
            order: [['createdAt', 'DESC']]
        });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve orders.', details: err.message });
    }
};

// API PUT /api/admin/orders/:id/status
exports.updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        const [updatedRows] = await Order.update({ status }, { where: { id } });
        if (updatedRows === 0) return res.status(404).json({ message: 'Order not found.' });
        res.json({ message: 'Order status updated successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update order status.', details: err.message });
    }
};

// API GET /api/admin/stats/revenue
exports.getRevenueStats = async (req, res) => {
    try {
        const totalRevenue = await Order.sum('total_amount', {
            where: { status: { [Op.in]: ['Delivered', 'Shipped'] } } // Chỉ tính doanh thu từ đơn hàng thành công
        });

        const pendingOrders = await Order.count({
            where: { status: 'Pending' }
        });
        
        // Giả lập thống kê doanh thu theo tháng (ví dụ)
        const monthlyRevenue = await Order.findAll({
            attributes: [
                [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m'), 'month'],
                [Sequelize.fn('SUM', Sequelize.col('total_amount')), 'revenue']
            ],
            where: { status: { [Op.in]: ['Delivered', 'Shipped'] } },
            group: ['month'],
            order: [[Sequelize.col('month'), 'ASC']]
        });

        res.json({
            totalRevenue: totalRevenue || 0,
            pendingOrders: pendingOrders,
            monthlyRevenue: monthlyRevenue
        });

    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve revenue statistics.', details: err.message });
    }
};