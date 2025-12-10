// backend/controllers/productController.js

const Product = require('../models/Product'); 
const { Op } = require('sequelize'); // <-- ĐẢM BẢO ĐÃ IMPORT Op CHO TÌM KIẾM

// --- Public: Lấy tất cả sản phẩm (Có tìm kiếm và phân loại) ---
exports.getAllProducts = async (req, res) => {
    // Lấy từ khóa tìm kiếm và tham số category (nếu có) từ query parameters
    const { keyword, category } = req.query; 
    
    let whereCondition = {};

    // 1. Logic Tìm kiếm theo Tên và Mô tả (Keyword)
    if (keyword) {
        // Sử dụng Op.or để tìm kiếm trong nhiều trường
        whereCondition = {
            [Op.or]: [
                { name: { [Op.like]: `%${keyword}%` } },
                { description: { [Op.like]: `%${keyword}%` } }
            ]
        };
    }
    
    // 2. Logic Lọc theo Danh mục (Category)
    // Nếu có tham số category, kết hợp với điều kiện tìm kiếm hiện có
    if (category) {
        // Sử dụng Op.and để kết hợp điều kiện (keyword hoặc không) với điều kiện category
        whereCondition = {
            [Op.and]: [
                whereCondition, // Giữ lại điều kiện tìm kiếm keyword (hoặc {})
                { category: category }
            ]
        };
    }

    try {
        const products = await Product.findAll({
            where: whereCondition, // Áp dụng điều kiện lọc/tìm kiếm
            order: [['created_at', 'DESC']]
        });
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve products.', details: err.message });
    }
};

// --- Public: Lấy chi tiết sản phẩm theo ID ---
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


// --- Admin: Tạo sản phẩm mới (CREATE) ---
exports.createProduct = async (req, res) => {
    // LƯU Ý: Phải xử lý Multer (upload ảnh) ở route
    const { name, description, price, stock, category } = req.body;
    // Lấy đường dẫn file đã upload (nếu bạn đang dùng Multer)
    const imagePath = req.file ? `/uploads/${req.file.filename}` : req.body.image_url || null; 

    try {
        const newProduct = await Product.create({ 
            name, description, price, stock, category, 
            image_url: imagePath 
        });
        res.status(201).json(newProduct);
    } catch (err) {
        res.status(500).json({ error: 'Failed to create product', details: err.message });
    }
};

// --- Admin: Cập nhật sản phẩm (UPDATE) ---
exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    
    // Xử lý imagePath nếu có file mới được upload
    let updateData = req.body;
    if (req.file) {
        updateData.image_url = `/uploads/${req.file.filename}`;
    }
    
    try {
        const [updatedRows] = await Product.update(updateData, {
            where: { id },
        });
        if (updatedRows === 0) return res.status(404).json({ message: 'Product not found or no change made' });
        
        const updatedProduct = await Product.findByPk(id);
        res.json(updatedProduct);
    } catch (err) {
        res.status(500).json({ error: 'Failed to update product', details: err.message });
    }
};

// --- Admin: Xóa sản phẩm (DELETE) ---
exports.deleteProduct = async (req, res) => {
    try {
        const result = await Product.destroy({
            where: { id: req.params.id }
        });
        
        if (result === 0) return res.status(404).json({ message: 'Product not found' });
        
        res.status(204).send(); 
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete product', details: err.message });
    }
};