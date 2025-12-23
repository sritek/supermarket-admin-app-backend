import Product from '../models/Product.js';
import InventoryLog from '../models/InventoryLog.js';
import { asyncHandler } from '../utils/errorHandler.js';

// @desc    Get inventory overview
// @route   GET /api/inventory
// @access  Private
export const getInventory = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    lowStock,
    search,
    category,
  } = req.query;

  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) {
    query.category = category;
  }

  if (lowStock === 'true') {
    // Find products where stock <= lowStockThreshold
    const products = await Product.find(query).populate('category', 'name');
    const lowStockProducts = products.filter(
      (p) => p.stock <= p.lowStockThreshold
    );

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const paginated = lowStockProducts.slice(skip, skip + limitNum);

    return res.status(200).json({
      success: true,
      data: paginated,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: lowStockProducts.length,
        pages: Math.ceil(lowStockProducts.length / limitNum),
      },
    });
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const products = await Product.find(query)
    .populate('category', 'name slug')
    .sort('name')
    .skip(skip)
    .limit(limitNum);

  const total = await Product.countDocuments(query);

  res.status(200).json({
    success: true,
    data: products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

// @desc    Get inventory logs
// @route   GET /api/inventory/logs
// @access  Private
export const getInventoryLogs = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 50,
    productId,
    reason,
    startDate,
    endDate,
  } = req.query;

  const query = {};

  if (productId) {
    query.product = productId;
  }

  if (reason) {
    query.reason = reason;
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) {
      query.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      query.createdAt.$lte = new Date(endDate);
    }
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const logs = await InventoryLog.find(query)
    .populate('product', 'name sku')
    .populate('performedBy', 'name email')
    .sort('-createdAt')
    .skip(skip)
    .limit(limitNum);

  const total = await InventoryLog.countDocuments(query);

  res.status(200).json({
    success: true,
    data: logs,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

// @desc    Adjust inventory
// @route   POST /api/inventory/adjust
// @access  Private (Admin, Inventory Manager)
export const adjustInventory = asyncHandler(async (req, res) => {
  const { productId, adjustment, reason, notes } = req.body;

  if (!productId || adjustment === undefined || !reason) {
    return res.status(400).json({
      success: false,
      error: 'Product ID, adjustment, and reason are required',
    });
  }

  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({
      success: false,
      error: 'Product not found',
    });
  }

  const previousStock = product.stock;
  const newStock = previousStock + adjustment;

  if (newStock < 0) {
    return res.status(400).json({
      success: false,
      error: 'Stock cannot be negative',
    });
  }

  // Update product stock
  product.stock = newStock;
  await product.save();

  // Create inventory log
  const log = await InventoryLog.create({
    product: productId,
    previousStock,
    adjustment,
    newStock,
    reason,
    notes,
    performedBy: req.user._id,
  });

  const populatedLog = await InventoryLog.findById(log._id)
    .populate('product', 'name sku')
    .populate('performedBy', 'name email');

  res.status(200).json({
    success: true,
    data: {
      product,
      log: populatedLog,
    },
  });
});

// @desc    Get low stock alerts
// @route   GET /api/inventory/alerts
// @access  Private
export const getLowStockAlerts = asyncHandler(async (req, res) => {
  const products = await Product.find({ status: 'ACTIVE' })
    .populate('category', 'name')
    .sort('stock');

  const lowStockProducts = products.filter(
    (p) => p.stock <= p.lowStockThreshold
  );

  res.status(200).json({
    success: true,
    data: lowStockProducts,
    count: lowStockProducts.length,
  });
});

