import express from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  bulkUpdateStock,
} from '../controllers/productController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { PERMISSIONS } from '../config/constants.js';
import { auditLog } from '../middlewares/audit.js';

const router = express.Router();

router
  .route('/')
  .get(protect, getProducts)
  .post(
    protect,
    authorize(PERMISSIONS.MANAGE_PRODUCTS, PERMISSIONS.UPDATE_PRODUCTS),
    auditLog('CREATE', 'Product'),
    createProduct
  );

router
  .route('/:id')
  .get(protect, getProduct)
  .put(
    protect,
    authorize(PERMISSIONS.MANAGE_PRODUCTS, PERMISSIONS.UPDATE_PRODUCTS),
    auditLog('UPDATE', 'Product'),
    updateProduct
  )
  .delete(
    protect,
    authorize(PERMISSIONS.MANAGE_PRODUCTS),
    auditLog('DELETE', 'Product'),
    deleteProduct
  );

router.put(
  '/bulk-stock',
  protect,
  authorize(PERMISSIONS.MANAGE_INVENTORY, PERMISSIONS.UPDATE_INVENTORY),
  bulkUpdateStock
);

export default router;

