import Category from '../models/Category.js';
import { asyncHandler } from '../utils/errorHandler.js';

// @desc    Get all categories
// @route   GET /api/categories
// @access  Private
export const getCategories = asyncHandler(async (req, res) => {
  const { isActive, parentCategory } = req.query;

  const query = {};

  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  if (parentCategory) {
    query.parentCategory = parentCategory;
  } else if (parentCategory === null) {
    query.parentCategory = null;
  }

  const categories = await Category.find(query)
    .populate('parentCategory', 'name slug')
    .sort('name');

  res.status(200).json({
    success: true,
    data: categories,
  });
});

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Private
export const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id).populate(
    'parentCategory',
    'name slug'
  );

  if (!category) {
    return res.status(404).json({
      success: false,
      error: 'Category not found',
    });
  }

  res.status(200).json({
    success: true,
    data: category,
  });
});

// @desc    Create category
// @route   POST /api/categories
// @access  Private (Admin)
export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);

  res.status(201).json({
    success: true,
    data: category,
  });
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private (Admin)
export const updateCategory = asyncHandler(async (req, res) => {
  let category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({
      success: false,
      error: 'Category not found',
    });
  }

  category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('parentCategory', 'name slug');

  res.status(200).json({
    success: true,
    data: category,
  });
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private (Admin)
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({
      success: false,
      error: 'Category not found',
    });
  }

  // Check if category has products
  const Product = (await import('../models/Product.js')).default;
  const productCount = await Product.countDocuments({ category: category._id });

  if (productCount > 0) {
    return res.status(400).json({
      success: false,
      error: `Cannot delete category. ${productCount} product(s) are using it.`,
    });
  }

  await category.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

