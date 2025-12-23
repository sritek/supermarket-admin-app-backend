import express from 'express';
import {
  getSalesAnalytics,
  getTopProducts,
  getCategorySales,
  getInventoryTurnover,
  getDashboardKPIs,
} from '../controllers/analyticsController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { PERMISSIONS } from '../config/constants.js';

const router = express.Router();

router.get('/dashboard', protect, getDashboardKPIs);
router.get(
  '/sales',
  protect,
  authorize(PERMISSIONS.VIEW_ANALYTICS),
  getSalesAnalytics
);
router.get(
  '/top-products',
  protect,
  authorize(PERMISSIONS.VIEW_ANALYTICS),
  getTopProducts
);
router.get(
  '/category-sales',
  protect,
  authorize(PERMISSIONS.VIEW_ANALYTICS),
  getCategorySales
);
router.get(
  '/inventory-turnover',
  protect,
  authorize(PERMISSIONS.VIEW_ANALYTICS),
  getInventoryTurnover
);

export default router;

