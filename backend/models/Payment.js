const { DataTypes } = require('sequelize');
const dbConfig = require('../config/db'); 
const sequelize = dbConfig.sequelize;

const Payment = sequelize.define('Payment', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    order_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    provider: { type: DataTypes.STRING(100), allowNull: true },
    amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'USD' },
    status: { type: DataTypes.STRING(50), allowNull: false },
    provider_payment_id: { type: DataTypes.STRING(255), allowNull: true },
}, {
    tableName: 'payments',
    timestamps: true,
    createdAt: 'created_at'
});

module.exports = Payment;