const { DataTypes } = require('sequelize');
const dbConfig = require('../config/db'); 
const sequelize = dbConfig.sequelize;

const User = require('./User');

const Address = sequelize.define('Address', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: {
        type: DataTypes.INTEGER,
        references: { model: User, key: 'id' },
        allowNull: false
    },
    label: { type: DataTypes.STRING(100), allowNull: true },
    full_name: { type: DataTypes.STRING(200), allowNull: true },
    phone: { type: DataTypes.STRING(50), allowNull: true },
    line1: { type: DataTypes.STRING(255), allowNull: false },
    line2: { type: DataTypes.STRING(255), allowNull: true },
    city: { type: DataTypes.STRING(100), allowNull: true },
    state: { type: DataTypes.STRING(100), allowNull: true },
    postal_code: { type: DataTypes.STRING(30), allowNull: true },
    country: { type: DataTypes.STRING(100), allowNull: true },
    is_default: { type: DataTypes.TINYINT(1), allowNull: false, defaultValue: 0 },
}, {
    tableName: 'addresses',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

Address.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(Address, { foreignKey: 'user_id', as: 'addresses' });

module.exports = Address;