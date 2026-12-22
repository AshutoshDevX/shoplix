import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { admin } from '../middleware/adminMiddleware.js';
import { getAdminStatus } from '../controller/analyticsController.js';


export const router = express.Router();


router.get("/", protect, admin,  getAdminStatus)