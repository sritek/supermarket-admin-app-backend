import express from 'express';
import {
  getInventory,
  getInventoryLogs,
  adjustInventory,
  getLowStockAlerts,
} from '../controllers/inventoryController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { PERMISSIONS } from '../config/constants.js';
import { auditLog } from '../middlewares/audit.js';

const router = express.Router();

router.get('/', protect, getInventory);
router.get('/logs', protect, getInventoryLogs);
router.get('/alerts', protect, getLowStockAlerts);
router.post(
  '/adjust',
  protect,
  authorize(PERMISSIONS.MANAGE_INVENTORY, PERMISSIONS.UPDATE_INVENTORY),
  auditLog('ADJUST', 'Inventory'),
  adjustInventory
);

export default router;

