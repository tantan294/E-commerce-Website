const { DataTypes } = require('sequelize');
const dbConfig = require('../config/db'); 
const sequelize = dbConfig.sequelize;

const Order = require('./Order');     
const Product = require('./Product'); 

const OrderItem = sequelize.define('OrderItem', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    order_id: {
        type: DataTypes.INTEGER,
        references: { model: Order, key: 'id' },
        allowNull: false
    },
    product_id: {
        type: DataTypes.INTEGER,
        references: { model: Product, key: 'id' },
        allowNull: true
    },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    price_at_order: { type: DataTypes.DECIMAL(12, 2), allowNull: false }, 
}, {
    tableName: 'order_items',
    timestamps: true,
    createdAt: 'created_at'
});

OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });

module.exports = OrderItem;