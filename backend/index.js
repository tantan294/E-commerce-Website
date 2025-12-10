const express = require('express');
const cors = require('cors');

// Sửa Import: Chỉ cần import đối tượng sequelize
const { sequelize } = require('./config/db'); 
require('dotenv').config();

// Import Routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes'); 

// Import tất cả Models để chúng được Sequelize biết đến (Quan trọng)
require('./models/User'); 
require('./models/Product'); 
require('./models/Category');
require('./models/ProductImage');
require('./models/Cart'); 
require('./models/Address');
require('./models/Order'); 
require('./models/OrderItem'); 
require('./models/Payment'); 


const app = express();
const PORT = process.env.PORT || 5000;
const adminRoutes = require('./routes/adminRoutes');
// Middleware
app.use(cors()); 
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// --- LOGIC KHỞI ĐỘNG (Kết nối và Đồng bộ trực tiếp) ---
// Sequelize sẽ cố gắng kết nối trực tiếp đến DB đã có và tạo/cập nhật bảng.
sequelize.sync({ alter: true }) 
    .then(() => {
        console.log('Database connection successful!');
        console.log('Models synced (tables created/updated)!');
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on port ${PORT}`);
    });
    })
    .catch(err => {
        // Lỗi này xảy ra nếu database không tồn tại hoặc thông tin đăng nhập sai
        console.error('Database sync failed. CHECK DB NAME/USER/PASSWORD:', err.message);
    });