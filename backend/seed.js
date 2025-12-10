const { sequelize } = require('./config/db');
const Product = require('./models/Product');
const Category = require('./models/Category');

async function seed() {
    try {
        // Create categories
        const [electronics] = await Category.findOrCreate({
            where: { slug: 'electronics' },
            defaults: {
                name: 'Electronics',
                description: 'Electronic devices and gadgets'
            }
        });

        const [clothing] = await Category.findOrCreate({
            where: { slug: 'clothing' },
            defaults: {
                name: 'Clothing',
                description: 'Fashion and apparel'
            }
        });

        // Create products
        await Product.findOrCreate({
            where: { slug: 'iphone-15' },
            defaults: {
                name: 'iPhone 15',
                description: 'Latest iPhone with advanced features',
                price: 999.99,
                stock: 50,
                sku: 'IPH15-128',
                category_id: electronics.id
            }
        });

        await Product.findOrCreate({
            where: { slug: 'samsung-galaxy-s24' },
            defaults: {
                name: 'Samsung Galaxy S24',
                description: 'Powerful Android smartphone',
                price: 899.99,
                stock: 30,
                sku: 'SGS24-256',
                category_id: electronics.id
            }
        });

        await Product.findOrCreate({
            where: { slug: 'nike-t-shirt' },
            defaults: {
                name: 'Nike T-Shirt',
                description: 'Comfortable cotton t-shirt',
                price: 29.99,
                stock: 100,
                sku: 'NIK-TS-M',
                category_id: clothing.id
            }
        });

        await Product.findOrCreate({
            where: { slug: 'levis-jeans' },
            defaults: {
                name: 'Levi\'s Jeans',
                description: 'Classic denim jeans',
                price: 79.99,
                stock: 75,
                sku: 'LEV-JN-32',
                category_id: clothing.id
            }
        });

        console.log('Sample data inserted or already exists!');
    } catch (error) {
        console.error('Error inserting sample data:', error);
    } finally {
        process.exit();
    }
}

seed();