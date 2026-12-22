import express from 'express';
import { createOrder, verifyPayment } from '../controller/paymentController.js';

export const router = express.Router();

router.post("/order",createOrder);
router.post("/verify",verifyPayment);