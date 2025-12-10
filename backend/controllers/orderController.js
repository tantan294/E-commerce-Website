// backend/controllers/orderController.js

const sequelize = require('../config/db').sequelize;
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');
const User = require('../models/User'); // Cần thiết cho việc include và kiểm tra User ID

// ====================================================================
// 1. API: TẠO ĐƠN HÀNG (Checkout) - POST /api/orders
// ====================================================================
exports.createOrder = async (req, res) => {
    // Thông tin từ Frontend (Checkout Form)
    const { orderItems, shippingAddress, paymentMethod, totalAmount } = req.body;
    const userId = req.user ? req.user.id : null; 

    // BẮT ĐẦU TRANSACTION để đảm bảo tính toàn vẹn (tồn kho và tạo bản ghi)
    const t = await sequelize.transaction();

    try {
        // 1. Kiểm tra tồn kho trước khi tạo đơn
        for (const item of orderItems) {
            const product = await Product.findByPk(item.id, { transaction: t });
            if (!product || product.stock < item.quantity) {
                await t.rollback();
                return res.status(400).json({ message: `Sản phẩm "${product ? product.name : 'Unknown'}" không đủ số lượng tồn kho.` });
            }
        }

        // 2. Tạo bản ghi Đơn hàng chính (Order)
        const order = await Order.create({
            user_id: userId,
            total_amount: totalAmount,
            status: 'Pending',
            shipping_address: shippingAddress,
            payment_method: paymentMethod
        }, { transaction: t });

        // 3. Tạo bản ghi Chi tiết Đơn hàng (OrderItems) và Giảm Tồn kho
        const orderItemsData = orderItems.map(item => ({
            order_id: order.id,
            product_id: item.id,
            quantity: item.quantity,
            price_at_order: item.price
        }));

        await OrderItem.bulkCreate(orderItemsData, { transaction: t });

        // Giảm tồn kho sản phẩm
        for (const item of orderItems) {
            await Product.decrement('stock', {
                by: item.quantity,
                where: { id: item.id },
                transaction: t
            });
        }
        
        // HOÀN TẤT TRANSACTION
        await t.commit();
        
        res.status(201).json({ 
            message: 'Order created successfully.', 
            orderId: order.id 
        });

    } catch (err) {
        // ROLLBACK nếu có bất kỳ lỗi nào xảy ra
        await t.rollback();
        console.error("Order creation failed:", err);
        res.status(500).json({ error: 'Failed to create order due to server error.', details: err.message });
    }
};

// ====================================================================
// 2. API: LỊCH SỬ ĐƠN HÀNG CỦA USER - GET /api/orders/user
// ====================================================================
exports.getUserOrders = async (req, res) => {
    // Lấy User ID từ token đã được xác thực (authenticateToken middleware)
    const userId = req.user.id; 

    try {
        const orders = await Order.findAll({
            where: { user_id: userId },
            // Include OrderItems và Product chi tiết để hiển thị lịch sử mua hàng
            include: [
                {
                    model: OrderItem,
                    as: 'items',
                    // Lấy tên và ảnh sản phẩm
                    include: { model: Product, as: 'product', attributes: ['name', 'image_url'] } 
                },
                {
                    model: User,
                    as: 'user',
                    attributes: ['username', 'email'] // Tùy chọn: Lấy thông tin user
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        if (!orders || orders.length === 0) {
            return res.status(200).json([]); // Trả về mảng trống nếu không có đơn hàng
        }

        res.json(orders);
    } catch (err) {
        console.error("Failed to retrieve user orders:", err);
        res.status(500).json({ error: 'Failed to retrieve order history.' });
    }
};
exports.cancelUserOrder = async (req, res) => {
    const orderId = req.params.id;
    const userId = req.user.id; 

    try {
        const order = await Order.findOne({
            where: { id: orderId, user_id: userId } // Đảm bảo đơn hàng thuộc về user này
        });

        if (!order) {
            return res.status(404).json({ message: "Đơn hàng không tìm thấy hoặc bạn không có quyền hủy." });
        }

        // --- 1. KIỂM TRA TRẠNG THÁI ---
        if (order.status !== 'Pending') {
            return res.status(400).json({ message: `Không thể hủy đơn hàng đã ở trạng thái: ${order.status}.` });
        }

        // --- 2. CẬP NHẬT TRẠNG THÁI ---
        await order.update({ status: 'Cancelled' });

        // --- 3. KHÔI PHỤC TỒN KHO (QUAN TRỌNG) ---
        const orderItems = await OrderItem.findAll({ where: { order_id: orderId } });
        
        for (const item of orderItems) {
            await Product.increment('stock', {
                by: item.quantity,
                where: { id: item.product_id }
            });
        }

        return res.json({ message: "Đơn hàng đã được hủy thành công và tồn kho đã được khôi phục." });

    } catch (err) {
        console.error("Order cancellation failed:", err);
        res.status(500).json({ error: 'Lỗi server khi hủy đơn hàng.' });
    }
};