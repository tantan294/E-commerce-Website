const { DataTypes } = require('sequelize');
const dbConfig = require('../config/db'); 
const sequelize = dbConfig.sequelize;

const User = require('./User'); 
const Product = require('./Product');

const Cart = sequelize.define('Cart', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true 
    },
    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: User,
            key: 'id',
        },
        allowNull: false,
    },
    product_id: {
        type: DataTypes.INTEGER,
        references: {
            model: Product,
            key: 'id',
        },
        allowNull: false
    },
    quantity: { 
        type: DataTypes.INTEGER, 
        allowNull: false,
        defaultValue: 1
    },
}, {
    tableName: 'cart_items',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        { unique: true, fields: ['user_id', 'product_id'] }
    ]
});

Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Cart.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

module.exports = Cart;