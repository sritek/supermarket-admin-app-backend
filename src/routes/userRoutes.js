import express from 'express';
import {
  getCustomers,
  getCustomer,
  getCustomerOrders,
  toggleBlockCustomer,
} from '../controllers/userController.js';
import { protect, requireRole } from '../middlewares/auth.js';
import { ROLES } from '../config/constants.js';
import { auditLog } from '../middlewares/audit.js';

const router = express.Router();

router.get('/customers', protect, requireRole(ROLES.ADMIN), getCustomers);
router.get('/customers/:id', protect, requireRole(ROLES.ADMIN), getCustomer);
router.get(
  '/customers/:id/orders',
  protect,
  requireRole(ROLES.ADMIN),
  getCustomerOrders
);
router.put(
  '/customers/:id/block',
  protect,
  requireRole(ROLES.ADMIN),
  auditLog('TOGGLE_BLOCK', 'Customer'),
  toggleBlockCustomer
);

export default router;

