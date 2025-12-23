import express from 'express';
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { PERMISSIONS } from '../config/constants.js';
import { auditLog } from '../middlewares/audit.js';

const router = express.Router();

router
  .route('/')
  .get(protect, getCategories)
  .post(
    protect,
    authorize(PERMISSIONS.MANAGE_CATEGORIES),
    auditLog('CREATE', 'Category'),
    createCategory
  );

router
  .route('/:id')
  .get(protect, getCategory)
  .put(
    protect,
    authorize(PERMISSIONS.MANAGE_CATEGORIES),
    auditLog('UPDATE', 'Category'),
    updateCategory
  )
  .delete(
    protect,
    authorize(PERMISSIONS.MANAGE_CATEGORIES),
    auditLog('DELETE', 'Category'),
    deleteCategory
  );

export default router;

