const Product = require('../models/Product');
const Admin = require('../models/Admin');
const asyncHandler = require('../utils/asyncHandler');
const { NotFoundError } = require('../utils/errors');

const getProducts = asyncHandler(async (req, res, next) => {
  const { category, search, sortBy, sortOrder, page = 1, limit = 10 } = req.query;

  const query = {};

  // Category filter
  if (category) {
    query.category = category;
  }

  // Search keyword (using Mongoose text index)
  if (search) {
    query.$text = { $search: search };
  }

  // Build sort options
  const sort = {};
  if (sortBy) {
    const order = sortOrder === 'desc' ? -1 : 1;
    sort[sortBy] = order;
  } else {
    sort.createdAt = -1; // default to newest
  }

  // Pagination calculations
  const pageNumber = parseInt(page, 10) || 1;
  const limitNumber = parseInt(limit, 10) || 10;
  const skip = (pageNumber - 1) * limitNumber;

  const total = await Product.countDocuments(query);
  const products = await Product.find(query)
    .sort(sort)
    .skip(skip)
    .limit(limitNumber);

  res.status(200).json({
    success: true,
    data: products,
    pagination: {
      total,
      page: pageNumber,
      limit: limitNumber,
      pages: Math.ceil(total / limitNumber)
    }
  });
});

const getProductById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const product = await Product.findById(id);
  if (!product) {
    throw new NotFoundError('Product');
  }

  res.status(200).json({
    success: true,
    data: product
  });
});

const getCategories = asyncHandler(async (req, res, next) => {
  // Fetch categories from the admin configuration first
  const adminDoc = await Admin.findOne();
  let categories = [];

  if (adminDoc && adminDoc.categories && adminDoc.categories.length > 0) {
    categories = adminDoc.categories.map(cat => ({
      name: cat.name,
      description: cat.description,
      id: cat._id
    }));
  } else {
    // Fallback: fetch distinct category values directly from products
    const distinctCategories = await Product.distinct('category');
    categories = distinctCategories.map(cat => ({ name: cat, description: '' }));
  }

  // Count products for each category
  const categoriesWithCount = await Promise.all(
    categories.map(async (cat) => {
      const count = await Product.countDocuments({ category: cat.name });
      return {
        name: cat.name,
        description: cat.description,
        id: cat.id,
        productCount: count
      };
    })
  );

  res.status(200).json({
    success: true,
    data: categoriesWithCount
  });
});

module.exports = {
  getProducts,
  getProductById,
  getCategories
};
