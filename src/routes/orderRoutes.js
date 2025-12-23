import express from 'express';
import {
  getOrders,
  getOrder,
  updateOrderStatus,
  assignOrder,
  getOrderStats,
} from '../controllers/orderController.js';
import { protect, authorize, requireRole } from '../middlewares/auth.js';
import { PERMISSIONS, ROLES } from '../config/constants.js';
import { auditLog } from '../middlewares/audit.js';

const router = express.Router();

router.get('/stats', protect, getOrderStats);
router.get('/', protect, getOrders);
router.get('/:id', protect, getOrder);
router.put(
  '/:id/status',
  protect,
  authorize(PERMISSIONS.MANAGE_ORDERS, PERMISSIONS.UPDATE_ORDER_STATUS),
  auditLog('UPDATE_STATUS', 'Order'),
  updateOrderStatus
);
router.put(
  '/:id/assign',
  protect,
  requireRole(ROLES.ADMIN),
  auditLog('ASSIGN', 'Order'),
  assignOrder
);

export default router;

