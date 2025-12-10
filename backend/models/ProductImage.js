const { DataTypes } = require('sequelize');
const dbConfig = require('../config/db'); 
const sequelize = dbConfig.sequelize;

const Product = require('./Product');

const ProductImage = sequelize.define('ProductImage', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    product_id: {
        type: DataTypes.INTEGER,
        references: { model: Product, key: 'id' },
        allowNull: false
    },
    url: { type: DataTypes.STRING(1024), allowNull: false },
    is_main: { type: DataTypes.TINYINT(1), allowNull: false, defaultValue: 0 },
    sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
    tableName: 'product_images',
    timestamps: true,
    createdAt: 'created_at'
});

ProductImage.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
Product.hasMany(ProductImage, { foreignKey: 'product_id', as: 'images' });

module.exports = ProductImage;