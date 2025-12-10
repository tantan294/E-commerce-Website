const { Sequelize } = require('sequelize');
require('dotenv').config();

const DB_NAME = process.env.DB_NAME;

// Tạo kết nối trực tiếp đến database
const sequelize = new Sequelize(
    DB_NAME, // Tên database đã có sẵn
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        logging: false,
    }
);

// Chỉ cần export đối tượng sequelize
module.exports = { sequelize, DB_NAME };