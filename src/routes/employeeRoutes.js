import express from 'express';
import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeOrders,
} from '../controllers/employeeController.js';
import { protect, requireRole } from '../middlewares/auth.js';
import { ROLES } from '../config/constants.js';
import { auditLog } from '../middlewares/audit.js';

const router = express.Router();

router.get('/', protect, requireRole(ROLES.ADMIN), getEmployees);
router.get('/:id', protect, requireRole(ROLES.ADMIN), getEmployee);
router.get('/:id/orders', protect, getEmployeeOrders);
router.post(
  '/',
  protect,
  requireRole(ROLES.ADMIN),
  auditLog('CREATE', 'Employee'),
  createEmployee
);
router.put(
  '/:id',
  protect,
  requireRole(ROLES.ADMIN),
  auditLog('UPDATE', 'Employee'),
  updateEmployee
);
router.delete(
  '/:id',
  protect,
  requireRole(ROLES.ADMIN),
  auditLog('DELETE', 'Employee'),
  deleteEmployee
);

export default router;

