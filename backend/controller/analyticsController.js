
import { db } from "../config/db.js";
import { serverError } from "../utils/serverError.js";

export const getAdminStatus = async (req, res) => {
    try {
        const totalUsers = await db.get(
            'SELECT COUNT(*) AS totalUsers FROM users WHERE role = ?',
            ['user']
        );

        const totalOrders = await db.get(
            'SELECT COUNT(*) AS totalOrders FROM orders'
        );

        const totalProducts = await db.get(
            'SELECT COUNT(*) AS totalProducts FROM products'
        );

        const revenue = await db.get(
            'SELECT COALESCE(SUM(total_amount), 0) AS totalRevenue FROM orders'
        );

        res.json({
            totalUsers: totalUsers.totalUsers,
            totalOrders: totalOrders.totalOrders,
            totalProducts: totalProducts.totalProducts,
            totalRevenue: revenue.totalRevenue
        });

    } catch (err) {
        return serverError(res, err);
    }
};
