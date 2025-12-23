import Employee from '../models/Employee.js';
import { asyncHandler } from '../utils/errorHandler.js';

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private (Admin)
export const getEmployees = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    role,
    isActive,
    search,
  } = req.query;

  const query = {};

  if (role) {
    query.role = role;
  }

  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { employeeId: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const employees = await Employee.find(query)
    .populate('createdBy', 'name email')
    .sort('-createdAt')
    .skip(skip)
    .limit(limitNum);

  const total = await Employee.countDocuments(query);

  res.status(200).json({
    success: true,
    data: employees,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private (Admin)
export const getEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('assignedOrders');

  if (!employee) {
    return res.status(404).json({
      success: false,
      error: 'Employee not found',
    });
  }

  res.status(200).json({
    success: true,
    data: employee,
  });
});

// @desc    Create employee
// @route   POST /api/employees
// @access  Private (Admin)
export const createEmployee = asyncHandler(async (req, res) => {
  // Generate employee ID
  const count = await Employee.countDocuments();
  const employeeId = `EMP-${String(count + 1).padStart(4, '0')}`;

  const employee = await Employee.create({
    ...req.body,
    employeeId,
    createdBy: req.user._id,
  });

  const populated = await Employee.findById(employee._id).populate(
    'createdBy',
    'name email'
  );

  res.status(201).json({
    success: true,
    data: populated,
  });
});

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private (Admin)
export const updateEmployee = asyncHandler(async (req, res) => {
  let employee = await Employee.findById(req.params.id);

  if (!employee) {
    return res.status(404).json({
      success: false,
      error: 'Employee not found',
    });
  }

  employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
    .populate('createdBy', 'name email')
    .populate('assignedOrders');

  res.status(200).json({
    success: true,
    data: employee,
  });
});

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (Admin)
export const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);

  if (!employee) {
    return res.status(404).json({
      success: false,
      error: 'Employee not found',
    });
  }

  await employee.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Get employee assigned orders
// @route   GET /api/employees/:id/orders
// @access  Private
export const getEmployeeOrders = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);

  if (!employee) {
    return res.status(404).json({
      success: false,
      error: 'Employee not found',
    });
  }

  // Check if user can access this employee's orders
  if (
    req.user.role === 'EMPLOYEE' &&
    req.user._id.toString() !== employee._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      error: 'Access denied',
    });
  }

  const Order = (await import('../models/Order.js')).default;
  const orders = await Order.find({ assignedTo: employee._id })
    .populate('customer', 'name email phone')
    .populate('items.product', 'name sku images')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    data: orders,
  });
});

