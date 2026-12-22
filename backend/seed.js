import bcrypt from 'bcryptjs';
import { db } from './config/db.js';

const demoPassword = 'ShoplixDemo123!';

const demoUsers = [
    {
        name: 'Shoplix Admin',
        email: 'admin@shoplix.test',
        role: 'admin'
    },
    {
        name: 'Jamie Customer',
        email: 'customer@shoplix.test',
        role: 'user'
    }
];

const demoProducts = [
    {
        name: 'Everyday Backpack',
        description: 'A durable backpack for commuting and weekend trips.',
        price: 79,
        category: 'Accessories',
        stock: 24,
        image: 'https://placehold.co/600x600?text=Everyday+Backpack',
        rating: 5,
        numReviews: 12
    },
    {
        name: 'Classic Sneakers',
        description: 'Comfortable low-top sneakers for everyday wear.',
        price: 89,
        category: 'Footwear',
        stock: 38,
        image: 'https://placehold.co/600x600?text=Classic+Sneakers',
        rating: 4,
        numReviews: 8
    },
    {
        name: 'Ceramic Coffee Mug',
        description: 'A simple ceramic mug with a generous 350 ml capacity.',
        price: 19,
        category: 'Home',
        stock: 60,
        image: 'https://placehold.co/600x600?text=Ceramic+Coffee+Mug',
        rating: 5,
        numReviews: 15
    }
];

const demoOrders = [
    {
        paymentId: 'demo-payment-001',
        status: 'shipped',
        fullName: 'Jamie Customer',
        street: '123 Market Street',
        city: 'San Francisco',
        postalCode: '94103',
        country: 'United States',
        items: [
            { productName: 'Everyday Backpack', qty: 1 },
            { productName: 'Ceramic Coffee Mug', qty: 2 }
        ]
    },
    {
        paymentId: 'demo-payment-002',
        status: 'delivered',
        fullName: 'Jamie Customer',
        street: '123 Market Street',
        city: 'San Francisco',
        postalCode: '94103',
        country: 'United States',
        items: [
            { productName: 'Classic Sneakers', qty: 1 }
        ]
    }
];

let transactionStarted = false;

try {
    await db.exec('PRAGMA foreign_keys = ON');
    await db.exec('BEGIN TRANSACTION');
    transactionStarted = true;

    const passwordHash = await bcrypt.hash(demoPassword, 10);
    for (const user of demoUsers) {
        await db.run(
            `INSERT OR IGNORE INTO users (name, email, password, role, isVerified)
             VALUES (?, ?, ?, ?, 1)`,
            [user.name, user.email, passwordHash, user.role]
        );
    }

    for (const product of demoProducts) {
        await db.run(
            `INSERT INTO products
                (name, description, price, category, stock, image, rating, numReviews)
             SELECT ?, ?, ?, ?, ?, ?, ?, ?
             WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = ?)`,
            [
                product.name,
                product.description,
                product.price,
                product.category,
                product.stock,
                product.image,
                product.rating,
                product.numReviews,
                product.name
            ]
        );
    }

    const customer = await db.get(
        'SELECT id FROM users WHERE email = ?',
        ['customer@shoplix.test']
    );
    const productsByName = new Map();
    for (const product of demoProducts) {
        const savedProduct = await db.get(
            'SELECT id, price FROM products WHERE name = ?',
            [product.name]
        );
        productsByName.set(product.name, savedProduct);
    }

    for (const order of demoOrders) {
        const existingOrder = await db.get(
            'SELECT id FROM orders WHERE payment_id = ?',
            [order.paymentId]
        );

        if (existingOrder) {
            continue;
        }

        const orderItems = order.items.map((item) => {
            const product = productsByName.get(item.productName);
            return {
                productId: product.id,
                qty: item.qty,
                price: product.price
            };
        });
        const totalAmount = orderItems.reduce(
            (total, item) => total + item.price * item.qty,
            0
        );

        const savedOrder = await db.run(
            `INSERT INTO orders
                (user_id, total_amount, full_name, street, city, postal_code,
                 country, payment_id, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                customer.id,
                totalAmount,
                order.fullName,
                order.street,
                order.city,
                order.postalCode,
                order.country,
                order.paymentId,
                order.status
            ]
        );

        for (const item of orderItems) {
            await db.run(
                `INSERT INTO order_items (order_id, product_id, qty, price)
                 VALUES (?, ?, ?, ?)`,
                [savedOrder.lastID, item.productId, item.qty, item.price]
            );
        }
    }

    await db.exec('COMMIT');
    transactionStarted = false;
    console.log('Demo data is ready. Login password for both demo accounts: ' + demoPassword);
    console.log('Admin: admin@shoplix.test | Customer: customer@shoplix.test');
} catch (error) {
    if (transactionStarted) {
        try {
            await db.exec('ROLLBACK');
        } catch (rollbackError) {
            console.error('Failed to roll back the seed transaction:', rollbackError);
        }
    }
    console.error('Failed to seed the database:', error);
    process.exitCode = 1;
} finally {
    await db.close();
}
