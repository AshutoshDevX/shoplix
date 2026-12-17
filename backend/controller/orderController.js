import { db } from "../config/db.js"
import { sendEmail } from "../utils/sendEmail.js"


export const createOrder = async (req, res) => {
    const { items, address, paymentId } = req.body;

    try {
        // 1. Validate request
        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            !address ||
            !paymentId
        ) {
            return res.status(400).json({
                message: "Invalid order data"
            });
        }

        // 2. Validate items
        for (const item of items) {
            if (
                !item.product_id ||
                !Number.isInteger(item.qty) ||
                item.qty < 1
            ) {
                return res.status(400).json({
                    message: "Invalid order items"
                });
            }
        }

        // 3. Start transaction
        await db.exec("BEGIN TRANSACTION");

        // Fetch actual product prices from database
        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const product = await db.get(
                `SELECT id, price FROM products WHERE id = ?`,
                [item.product_id]
            );

            if (!product) {
                throw new Error("Product not found");
            }

            const price = product.price;

            totalAmount += price * item.qty;

            orderItems.push({
                product_id: product.id,
                qty: item.qty,
                price
            });
        }

        // 4. Create order
        const order = await db.run(`
            INSERT INTO orders (
                user_id,
                total_amount,
                full_name,
                street,
                city,
                postal_code,
                country,
                payment_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            req.session.userId,
            totalAmount,
            address.fullName,
            address.street,
            address.city,
            address.postalCode,
            address.country,
            paymentId
        ]);

        // 5. Insert all order items
        for (const item of orderItems) {
            await db.run(`
                INSERT INTO order_items (
                    order_id,
                    product_id,
                    qty,
                    price
                )
                VALUES (?, ?, ?, ?)
            `, [
                order.lastID,
                item.product_id,
                item.qty,
                item.price
            ]);
        }

        // 6. Commit transaction
        await db.exec("COMMIT");

        // 7. Send confirmation email
        const message = `
            <h2>Order Confirmation</h2>
            <p>Hello ${req.session.name},</p>
            <p>Your order has been successfully placed!
            Order ID: <strong>${order.lastID}</strong></p>
            <p>Total Amount: $${totalAmount.toFixed(2)}</p>
            <p>Shipping Address: ${address.street}, ${address.city}</p>
            <p>Thank you for shopping with ShopNest!</p>
        `;

        await sendEmail(
            req.session.email,
            'Order Created',
            message
        );

        return res.status(201).json({
            message: "Order created successfully",
            orderId: order.lastID
        });

    } catch (err) {
        await db.exec("ROLLBACK");

        console.error("Error:", err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const getMyOrders = async(req,res)=>{
    try{
        const orders = await db.all(`
            select * from orders where user_id=?`
            ,[req.session.userId]);

        res.json({success:true,message:"Orders fetch successfully",orders})
    }catch(err){
        console.error("Error: ",err)
        res.status(500).json({message: "Internal server error"})
    }
}

export const getOrders = async(req,res)=>{
    try{
        const orders = await db.all(`
    SELECT
        o.*,
        oi.product_id,
        oi.qty,
        oi.price,
        p.name AS product_name,
        p.price AS current_price
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.id
    WHERE o.user_id = ?
`, [req.session.userId]);

        res.json({success:true,message:"Orders fetch successfully",orders})
    }catch(err){
        console.error("Error: ",err)
        res.status(500).json({message: "Internal server error"})
    }
}


export const updateOrderStatus = async(req,res)=>{
    try{
        const orderId  = req.params.id;
        const { status } = req.body;

        if(!orderId || !status){
            return res.status(400).json({message:"Order ID and status are required"})
        }

        const result = await db.run(`
            update orders set
            status = ? where id = ?
            `,[status,orderId])

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const order = await db.get('select * from orders where id=?',[orderId])
        res.json({message: "Order status updated successfully",order})
    }catch(err){
        console.error("Error:",err)
        res.status(500).json({message: "Internal server error"})
    }
}