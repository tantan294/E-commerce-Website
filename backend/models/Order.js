const { DataTypes } = require('sequelize');
const dbConfig = require('../config/db'); 
const sequelize = dbConfig.sequelize;

const User = require('./User');
const Address = require('./Address');

const Order = sequelize.define('Order', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: {
        type: DataTypes.INTEGER,
        references: { model: User, key: 'id' },
        allowNull: true
    },
    total_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0.00 },
    status: { type: DataTypes.ENUM('pending','paid','shipped','completed','cancelled','refunded'), defaultValue: 'pending' },
    shipping_address_id: { type: DataTypes.INTEGER, allowNull: true },
    payment_id: { type: DataTypes.INTEGER, allowNull: true },
    payment_method: { type: DataTypes.STRING(100), allowNull: true },
}, {
    tableName: 'orders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Order.belongsTo(Address, { foreignKey: 'shipping_address_id', as: 'shippingAddress' });
User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });

module.exports = Order;