import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/errorHandler.js';
import { ORDER_STATUS } from '../config/constants.js';

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private
export const getOrders = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    status,
    paymentMethod,
    paymentStatus,
    startDate,
    endDate,
    assignedTo,
  } = req.query;

  const query = {};

  if (status) {
    query.status = status;
  }

  if (paymentMethod) {
    query.paymentMethod = paymentMethod;
  }

  if (paymentStatus) {
    query.paymentStatus = paymentStatus;
  }

  if (assignedTo) {
    query.assignedTo = assignedTo;
  }

  // If employee, only show assigned orders
  if (req.user.role === 'EMPLOYEE') {
    query.assignedTo = req.user._id;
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

  const orders = await Order.find(query)
    .populate('customer', 'name email phone')
    .populate('assignedTo', 'name email employeeId')
    .populate('items.product', 'name sku images')
    .sort('-createdAt')
    .skip(skip)
    .limit(limitNum);

  const total = await Order.countDocuments(query);

  res.status(200).json({
    success: true,
    data: orders,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('customer', 'name email phone address')
    .populate('assignedTo', 'name email employeeId')
    .populate('items.product', 'name sku images price');

  if (!order) {
    return res.status(404).json({
      success: false,
      error: 'Order not found',
    });
  }

  // Check if employee can access this order
  if (
    req.user.role === 'EMPLOYEE' &&
    order.assignedTo?._id.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      error: 'Access denied',
    });
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!status || !Object.values(ORDER_STATUS).includes(status)) {
    return res.status(400).json({
      success: false,
      error: 'Valid status is required',
    });
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      success: false,
      error: 'Order not found',
    });
  }

  // Check if employee can update this order
  if (
    req.user.role === 'EMPLOYEE' &&
    order.assignedTo?.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      error: 'Access denied',
    });
  }

  order.status = status;
  await order.save();

  const updatedOrder = await Order.findById(order._id)
    .populate('customer', 'name email phone')
    .populate('assignedTo', 'name email employeeId')
    .populate('items.product', 'name sku images');

  res.status(200).json({
    success: true,
    data: updatedOrder,
  });
});

// @desc    Assign order to employee
// @route   PUT /api/orders/:id/assign
// @access  Private (Admin)
export const assignOrder = asyncHandler(async (req, res) => {
  const { employeeId } = req.body;

  if (!employeeId) {
    return res.status(400).json({
      success: false,
      error: 'Employee ID is required',
    });
  }

  const Employee = (await import('../models/Employee.js')).default;
  const employee = await Employee.findById(employeeId);

  if (!employee || !employee.isActive) {
    return res.status(404).json({
      success: false,
      error: 'Employee not found or inactive',
    });
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      success: false,
      error: 'Order not found',
    });
  }

  order.assignedTo = employeeId;
  await order.save();

  // Add to employee's assigned orders
  if (!employee.assignedOrders.includes(order._id)) {
    employee.assignedOrders.push(order._id);
    await employee.save();
  }

  const updatedOrder = await Order.findById(order._id)
    .populate('customer', 'name email phone')
    .populate('assignedTo', 'name email employeeId')
    .populate('items.product', 'name sku images');

  res.status(200).json({
    success: true,
    data: updatedOrder,
  });
});

// @desc    Get order statistics
// @route   GET /api/orders/stats
// @access  Private
export const getOrderStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const query = {};

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) {
      query.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      query.createdAt.$lte = new Date(endDate);
    }
  }

  const totalOrders = await Order.countDocuments(query);
  const totalRevenue = await Order.aggregate([
    { $match: query },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);

  const statusCounts = await Order.aggregate([
    { $match: query },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOrders = await Order.countDocuments({
    ...query,
    createdAt: { $gte: today },
  });

  const todayRevenue = await Order.aggregate([
    {
      $match: {
        ...query,
        createdAt: { $gte: today },
      },
    },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      todayOrders,
      todayRevenue: todayRevenue[0]?.total || 0,
      statusCounts: statusCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
    },
  });
});

