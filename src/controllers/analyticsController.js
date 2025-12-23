import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/errorHandler.js';

// @desc    Get sales analytics
// @route   GET /api/analytics/sales
// @access  Private
export const getSalesAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate, groupBy = 'day' } = req.query;

  const matchQuery = {};

  if (startDate || endDate) {
    matchQuery.createdAt = {};
    if (startDate) {
      matchQuery.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      matchQuery.createdAt.$lte = new Date(endDate);
    }
  }

  let groupFormat;
  if (groupBy === 'day') {
    groupFormat = {
      year: { $year: '$createdAt' },
      month: { $month: '$createdAt' },
      day: { $dayOfMonth: '$createdAt' },
    };
  } else if (groupBy === 'week') {
    groupFormat = {
      year: { $year: '$createdAt' },
      week: { $week: '$createdAt' },
    };
  } else {
    groupFormat = {
      year: { $year: '$createdAt' },
      month: { $month: '$createdAt' },
    };
  }

  const sales = await Order.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: groupFormat,
        totalRevenue: { $sum: '$total' },
        orderCount: { $sum: 1 },
        avgOrderValue: { $avg: '$total' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1, '_id.week': 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: sales,
  });
});

// @desc    Get top selling products
// @route   GET /api/analytics/top-products
// @access  Private
export const getTopProducts = asyncHandler(async (req, res) => {
  const { startDate, endDate, limit = 10 } = req.query;

  const matchQuery = {};

  if (startDate || endDate) {
    matchQuery.createdAt = {};
    if (startDate) {
      matchQuery.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      matchQuery.createdAt.$lte = new Date(endDate);
    }
  }

  const topProducts = await Order.aggregate([
    { $match: matchQuery },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        totalQuantity: { $sum: '$items.quantity' },
        totalRevenue: { $sum: '$items.subtotal' },
        orderCount: { $sum: 1 },
      },
    },
    { $sort: { totalQuantity: -1 } },
    { $limit: parseInt(limit) },
  ]);

  // Populate product details
  const productIds = topProducts.map((item) => item._id);
  const products = await Product.find({ _id: { $in: productIds } }).select(
    'name sku images category'
  );

  const result = topProducts.map((item) => {
    const product = products.find(
      (p) => p._id.toString() === item._id.toString()
    );
    return {
      product: product || { _id: item._id },
      totalQuantity: item.totalQuantity,
      totalRevenue: item.totalRevenue,
      orderCount: item.orderCount,
    };
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

// @desc    Get category-wise sales
// @route   GET /api/analytics/category-sales
// @access  Private
export const getCategorySales = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const matchQuery = {};

  if (startDate || endDate) {
    matchQuery.createdAt = {};
    if (startDate) {
      matchQuery.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      matchQuery.createdAt.$lte = new Date(endDate);
    }
  }

  const categorySales = await Order.aggregate([
    { $match: matchQuery },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'products',
        localField: 'items.product',
        foreignField: '_id',
        as: 'productData',
      },
    },
    { $unwind: '$productData' },
    {
      $lookup: {
        from: 'categories',
        localField: 'productData.category',
        foreignField: '_id',
        as: 'categoryData',
      },
    },
    { $unwind: '$categoryData' },
    {
      $group: {
        _id: '$categoryData._id',
        categoryName: { $first: '$categoryData.name' },
        totalRevenue: { $sum: '$items.subtotal' },
        totalQuantity: { $sum: '$items.quantity' },
        orderCount: { $sum: 1 },
      },
    },
    { $sort: { totalRevenue: -1 } },
  ]);

  res.status(200).json({
    success: true,
    data: categorySales,
  });
});

// @desc    Get inventory turnover
// @route   GET /api/analytics/inventory-turnover
// @access  Private
export const getInventoryTurnover = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const matchQuery = {};

  if (startDate || endDate) {
    matchQuery.createdAt = {};
    if (startDate) {
      matchQuery.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      matchQuery.createdAt.$lte = new Date(endDate);
    }
  }

  const productSales = await Order.aggregate([
    { $match: matchQuery },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        totalQuantitySold: { $sum: '$items.quantity' },
        totalRevenue: { $sum: '$items.subtotal' },
      },
    },
  ]);

  const productIds = productSales.map((item) => item._id);
  const products = await Product.find({ _id: { $in: productIds } }).select(
    'name sku stock category'
  );

  const turnover = productSales.map((item) => {
    const product = products.find(
      (p) => p._id.toString() === item._id.toString()
    );
    const avgStock = product?.stock || 0;
    const turnoverRate = avgStock > 0 ? item.totalQuantitySold / avgStock : 0;

    return {
      product: product || { _id: item._id },
      totalQuantitySold: item.totalQuantitySold,
      totalRevenue: item.totalRevenue,
      currentStock: avgStock,
      turnoverRate: turnoverRate.toFixed(2),
    };
  });

  res.status(200).json({
    success: true,
    data: turnover,
  });
});

// @desc    Get dashboard KPIs
// @route   GET /api/analytics/dashboard
// @access  Private
export const getDashboardKPIs = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  // Today's orders
  const todayOrders = await Order.countDocuments({
    createdAt: { $gte: today },
  });

  const todayRevenue = await Order.aggregate([
    { $match: { createdAt: { $gte: today } } },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);

  // Week's orders
  const weekOrders = await Order.countDocuments({
    createdAt: { $gte: weekAgo },
  });

  const weekRevenue = await Order.aggregate([
    { $match: { createdAt: { $gte: weekAgo } } },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);

  // Active products
  const activeProducts = await Product.countDocuments({ status: 'ACTIVE' });

  // Low stock products
  const products = await Product.find({ status: 'ACTIVE' });
  const lowStockCount = products.filter(
    (p) => p.stock <= p.lowStockThreshold
  ).length;

  // Recent orders
  const recentOrders = await Order.find()
    .populate('customer', 'name email')
    .populate('items.product', 'name')
    .sort('-createdAt')
    .limit(10);

  res.status(200).json({
    success: true,
    data: {
      todayOrders,
      todayRevenue: todayRevenue[0]?.total || 0,
      weekOrders,
      weekRevenue: weekRevenue[0]?.total || 0,
      activeProducts,
      lowStockCount,
      recentOrders,
    },
  });
});

