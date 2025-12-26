import User from '../models/User.js';
import Order from '../models/Order.js';
import { asyncHandler } from '../utils/errorHandler.js';

// @desc    Get all customers
// @route   GET /api/users/customers
// @access  Private (Admin)
export const getCustomers = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    search,
    isBlocked,
  } = req.query;

  const query = { role: 'customer' };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  // Note: User model doesn't have isBlocked field yet
  // Can be added to customer DB User model if needed

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const users = await User.find(query)
    .select('-password -otp -otpExpiry')
    .sort('-createdAt')
    .skip(skip)
    .limit(limitNum);

  // Get order stats for each customer
  const customersWithStats = await Promise.all(
    users.map(async (user) => {
      const orders = await Order.find({ customer: user._id });
      const totalOrders = orders.length;
      const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);

      return {
        _id: user._id,
        customerId: user._id.toString(),
        name: user.name || 'N/A',
        email: user.email,
        phone: user.phone || 'N/A',
        totalOrders,
        totalSpent,
        isBlocked: false, // Can be added to User model if needed
        createdAt: user.createdAt,
      };
    })
  );

  const total = await User.countDocuments(query);

  res.status(200).json({
    success: true,
    data: customersWithStats,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

// @desc    Get single customer
// @route   GET /api/users/customers/:id
// @access  Private (Admin)
export const getCustomer = asyncHandler(async (req, res) => {
  const User = (await import('../models/User.js')).default;
  const Order = (await import('../models/Order.js')).default;

  const user = await User.findById(req.params.id)
    .select('-password -otp -otpExpiry');

  if (!user || user.role !== 'customer') {
    return res.status(404).json({
      success: false,
      error: 'Customer not found',
    });
  }

  const orders = await Order.find({ customer: user._id });
  const totalOrders = orders.length;
  const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);

  res.status(200).json({
    success: true,
    data: {
      _id: user._id,
      customerId: user._id.toString(),
      name: user.name || 'N/A',
      email: user.email,
      phone: user.phone || 'N/A',
      totalOrders,
      totalSpent,
      isBlocked: false,
      createdAt: user.createdAt,
    },
  });
});

// @desc    Get customer orders
// @route   GET /api/users/customers/:id/orders
// @access  Private (Admin)
export const getCustomerOrders = asyncHandler(async (req, res) => {
  const Order = (await import('../models/Order.js')).default;
  
  // Find orders by customer ID (customer is ObjectId from customer DB)
  const orders = await Order.find({ customer: req.params.id })
    .populate('items.product', 'name sku images')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    data: orders,
  });
});

// @desc    Block/Unblock customer
// @route   PUT /api/users/customers/:id/block
// @access  Private (Admin)
export const toggleBlockCustomer = asyncHandler(async (req, res) => {
  const User = (await import('../models/User.js')).default;

  const user = await User.findById(req.params.id);

  if (!user || user.role !== 'customer') {
    return res.status(404).json({
      success: false,
      error: 'Customer not found',
    });
  }

  // Note: User model in customer DB would need an isBlocked field
  // For now, we'll add it if it doesn't exist
  if (user.isBlocked === undefined) {
    user.isBlocked = false;
  }
  user.isBlocked = !user.isBlocked;
  await user.save();

  res.status(200).json({
    success: true,
    data: {
      _id: user._id,
      isBlocked: user.isBlocked,
    },
  });
});

