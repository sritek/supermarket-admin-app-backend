import Customer from '../models/Customer.js';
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

  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  if (isBlocked !== undefined) {
    query.isBlocked = isBlocked === 'true';
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const customers = await Customer.find(query)
    .sort('-createdAt')
    .skip(skip)
    .limit(limitNum);

  const total = await Customer.countDocuments(query);

  res.status(200).json({
    success: true,
    data: customers,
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
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    return res.status(404).json({
      success: false,
      error: 'Customer not found',
    });
  }

  res.status(200).json({
    success: true,
    data: customer,
  });
});

// @desc    Get customer orders
// @route   GET /api/users/customers/:id/orders
// @access  Private (Admin)
export const getCustomerOrders = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    return res.status(404).json({
      success: false,
      error: 'Customer not found',
    });
  }

  const orders = await Order.find({ customer: customer._id })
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
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    return res.status(404).json({
      success: false,
      error: 'Customer not found',
    });
  }

  customer.isBlocked = !customer.isBlocked;
  await customer.save();

  res.status(200).json({
    success: true,
    data: customer,
  });
});

