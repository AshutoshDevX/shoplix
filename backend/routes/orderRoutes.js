import express from 'express'
import { protect } from '../middleware/authMiddleware.js';
import { admin } from '../middleware/adminMiddleware.js';
import { createOrder, getOrders, getMyOrders, updateOrderStatus } from '../controller/orderController.js';

export const router = express.Router();


router.route('/').get(protect, admin, getOrders).post(protect, createOrder);
router.route('/:id/status').put(protect, admin, updateOrderStatus);
router.route('/myorders').get(protect,getMyOrders)
