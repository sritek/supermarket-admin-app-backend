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

  // Note: customer is in different DB, so we can't populate it
  const orders = await Order.find(query)
    .populate('assignedTo', 'name email employeeId')
    .populate('items.product', 'name sku images')
    .sort('-createdAt')
    .skip(skip)
    .limit(limitNum);

  // Fetch customer data from customer DB
  const User = (await import('../models/User.js')).default;
  const customerMap = new Map();
  
  // Get unique customer IDs
  const customerIds = [...new Set(orders.map(order => order.customer.toString()))];
  
  // Fetch customer data in parallel
  try {
    const users = await User.find({ _id: { $in: customerIds } })
      .select('_id name email phone');
    
    users.forEach((user) => {
      customerMap.set(user._id.toString(), {
        _id: user._id,
        name: user.name || 'Unknown Customer',
        email: user.email,
        phone: user.phone || 'N/A',
      });
    });
  } catch (error) {
    console.error('Error fetching customers from customer DB:', error);
  }
  
  // Set default for any missing customers
  customerIds.forEach((customerId) => {
    if (!customerMap.has(customerId)) {
      customerMap.set(customerId, {
        _id: customerId,
        name: 'Unknown Customer',
        email: 'N/A',
      });
    }
  });

  // Attach customer data to orders
  const ordersWithCustomers = orders.map(order => {
    const orderObj = order.toObject ? order.toObject() : order;
    const customerData = customerMap.get(order.customer.toString()) || {
      _id: order.customer,
      name: 'Unknown Customer',
      email: 'N/A',
    };
    return {
      ...orderObj,
      customer: customerData,
    };
  });

  const total = await Order.countDocuments(query);

  res.status(200).json({
    success: true,
    data: ordersWithCustomers,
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
  // Note: customer is in different DB, can't populate
  const order = await Order.findById(req.params.id)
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

  // Fetch customer data from customer DB
  const User = (await import('../models/User.js')).default;
  let customerData = {
    _id: order.customer,
    name: 'Unknown Customer',
    email: 'N/A',
  };

  try {
    const user = await User.findById(order.customer).select('_id name email phone');
    if (user) {
      customerData = {
        _id: user._id,
        name: user.name || 'Unknown Customer',
        email: user.email,
        phone: user.phone || 'N/A',
      };
    }
  } catch (error) {
    console.error('Error fetching customer from customer DB:', error);
  }

  const orderObj = order.toObject ? order.toObject() : order;
  orderObj.customer = customerData;

  res.status(200).json({
    success: true,
    data: orderObj,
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
    .populate('assignedTo', 'name email employeeId')
    .populate('items.product', 'name sku images');

  // Fetch customer data from customer DB
  const User = (await import('../models/User.js')).default;
  let customerData = {
    _id: order.customer,
    name: 'Unknown Customer',
    email: 'N/A',
  };

  try {
    const user = await User.findById(order.customer).select('_id name email phone');
    if (user) {
      customerData = {
        _id: user._id,
        name: user.name || 'Unknown Customer',
        email: user.email,
        phone: user.phone || 'N/A',
      };
    }
  } catch (error) {
    console.error('Error fetching customer from customer DB:', error);
  }

  const orderObj = updatedOrder.toObject ? updatedOrder.toObject() : updatedOrder;
  orderObj.customer = customerData;

  res.status(200).json({
    success: true,
    data: orderObj,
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
    .populate('assignedTo', 'name email employeeId')
    .populate('items.product', 'name sku images');

  // Fetch customer data from customer DB
  const User = (await import('../models/User.js')).default;
  let customerData = {
    _id: order.customer,
    name: 'Unknown Customer',
    email: 'N/A',
  };

  try {
    const user = await User.findById(order.customer).select('_id name email phone');
    if (user) {
      customerData = {
        _id: user._id,
        name: user.name || 'Unknown Customer',
        email: user.email,
        phone: user.phone || 'N/A',
      };
    }
  } catch (error) {
    console.error('Error fetching customer from customer DB:', error);
  }

  const orderObj = updatedOrder.toObject ? updatedOrder.toObject() : updatedOrder;
  orderObj.customer = customerData;

  res.status(200).json({
    success: true,
    data: orderObj,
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

