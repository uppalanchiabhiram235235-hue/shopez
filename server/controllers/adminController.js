const Product = require('../models/Product');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const { ValidationError, NotFoundError, AuthorizationError } = require('../utils/errors');

// --- Product Management ---

const addProduct = asyncHandler(async (req, res, next) => {
  const { name, description, price, discount, category, image, stock } = req.body;

  if (price < 0) {
    throw new ValidationError('Price must be a non-negative number');
  }
  if (discount !== undefined && (discount < 0 || discount > 100)) {
    throw new ValidationError('Discount percentage must be between 0 and 100');
  }

  const product = new Product({
    name,
    description,
    price,
    discount: discount || 0,
    category,
    image,
    stock: stock || 0
  });

  await product.save();

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product
  });
});

const updateProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updates = req.body;

  if (updates.price !== undefined && updates.price < 0) {
    throw new ValidationError('Price must be a non-negative number');
  }
  if (updates.discount !== undefined && (updates.discount < 0 || updates.discount > 100)) {
    throw new ValidationError('Discount percentage must be between 0 and 100');
  }

  const product = await Product.findById(id);
  if (!product) {
    throw new NotFoundError('Product');
  }

  Object.keys(updates).forEach(key => {
    product[key] = updates[key];
  });

  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: product
  });
});

const deleteProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const product = await Product.findById(id);
  if (!product) {
    throw new NotFoundError('Product');
  }

  await Product.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully'
  });
});

// --- Banner Management ---

const getBanners = asyncHandler(async (req, res, next) => {
  const admin = await Admin.findOne();
  if (!admin) {
    return res.status(200).json({
      success: true,
      data: []
    });
  }

  res.status(200).json({
    success: true,
    data: admin.banners
  });
});

const addBanner = asyncHandler(async (req, res, next) => {
  const { imageUrl, title, link } = req.body;

  if (!imageUrl) {
    throw new ValidationError('Banner image URL is required');
  }

  let admin = await Admin.findOne();
  if (!admin) {
    // Create configuration document if one does not exist
    admin = new Admin({
      username: 'admin_config',
      email: 'admin_config@shopez.com',
      password: 'default_admin_password_123'
    });
  }

  await admin.addBanner(imageUrl, title, link);

  res.status(201).json({
    success: true,
    message: 'Banner added successfully',
    data: admin.banners[admin.banners.length - 1]
  });
});

const deleteBanner = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const admin = await Admin.findOne();
  if (!admin) {
    throw new NotFoundError('Admin configuration');
  }

  await admin.removeBanner(id);

  res.status(200).json({
    success: true,
    message: 'Banner deleted successfully'
  });
});

// --- Category Management ---

const createCategory = asyncHandler(async (req, res, next) => {
  const { name, description } = req.body;

  if (!name || !name.trim()) {
    throw new ValidationError('Category name is required');
  }

  let admin = await Admin.findOne();
  if (!admin) {
    admin = new Admin({
      username: 'admin_config',
      email: 'admin_config@shopez.com',
      password: 'default_admin_password_123'
    });
  }

  await admin.addCategory(name, description);

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: admin.categories[admin.categories.length - 1]
  });
});

const updateCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name, description } = req.body;

  const admin = await Admin.findOne();
  if (!admin) {
    throw new NotFoundError('Admin configuration');
  }

  await admin.updateCategory(id, { name, description });

  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    data: admin.categories.id(id)
  });
});

const deleteCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { reassignTo } = req.body; // Target category name if provided

  const admin = await Admin.findOne();
  if (!admin) {
    throw new NotFoundError('Admin configuration');
  }

  const category = admin.categories.id(id);
  if (!category) {
    throw new NotFoundError('Category');
  }

  const oldCategoryName = category.name;
  const targetCategoryName = reassignTo || 'Uncategorized';

  // Reassign products (Requirement 13.6 / 206)
  const updateResult = await Product.updateMany(
    { category: oldCategoryName },
    { category: targetCategoryName }
  );

  await admin.removeCategory(id);

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully',
    data: {
      reassignmentCount: updateResult.modifiedCount,
      reassignedTo: targetCategoryName
    }
  });
});

// --- Order Management ---

const getAllOrders = asyncHandler(async (req, res, next) => {
  const { status, startDate, endDate, search, page = 1, limit = 10 } = req.query;

  const query = {};

  if (status) {
    query.status = status;
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  if (search) {
    if (search.startsWith('ORD-')) {
      query.orderId = { $regex: search, $options: 'i' };
    } else {
      // Find matching users by email
      const users = await User.find({ email: { $regex: search, $options: 'i' } });
      const userIds = users.map(u => u._id);
      
      query.$or = [
        { orderId: { $regex: search, $options: 'i' } },
        { userId: { $in: userIds } }
      ];
    }
  }

  const pageNumber = parseInt(page, 10) || 1;
  const limitNumber = parseInt(limit, 10) || 10;
  const skip = (pageNumber - 1) * limitNumber;

  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .populate('userId', 'username email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNumber);

  res.status(200).json({
    success: true,
    data: orders,
    pagination: {
      total,
      page: pageNumber,
      limit: limitNumber,
      pages: Math.ceil(total / limitNumber)
    }
  });
});

const updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { orderId } = req.params;
  const { status } = req.body;

  if (!status) {
    throw new ValidationError('Status is required');
  }

  const order = await Order.findOne({ orderId });
  if (!order) {
    throw new NotFoundError('Order');
  }

  try {
    // Invoke transition validation hook/methods on model
    order.updateStatus(status);

    // If order is delivered and is cash on delivery, mark payment completed
    if (status === 'delivered' && order.paymentMethod === 'cash_on_delivery') {
      order.paymentStatus = 'completed';
    }

    await order.save();
  } catch (err) {
    throw new ValidationError(err.message);
  }

  res.status(200).json({
    success: true,
    message: 'Order status updated successfully',
    data: order
  });
});

// --- Analytics ---

const getAnalytics = asyncHandler(async (req, res, next) => {
  const { period = 'monthly' } = req.query;

  // Real-time metrics
  const totalOrders = await Order.countDocuments();
  const totalUsers = await User.countDocuments();
  const totalProducts = await Product.countDocuments();

  // Total revenue from completed orders
  const revenueResult = await Order.aggregate([
    { $match: { paymentStatus: 'completed' } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } }
  ]);
  const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

  // Revenue by period (daily, weekly, monthly)
  let groupFormat = '%Y-%m'; // default monthly
  if (period === 'daily') {
    groupFormat = '%Y-%m-%d';
  } else if (period === 'weekly') {
    groupFormat = '%Y-W%U'; // Format as Year-WeekNumber
  }

  const revenueByPeriod = await Order.aggregate([
    { $match: { paymentStatus: 'completed' } },
    {
      $group: {
        _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
        revenue: { $sum: '$totalAmount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Top selling products by quantity
  const topProducts = await Order.aggregate([
    { $unwind: '$products' },
    {
      $group: {
        _id: '$products.productId',
        name: { $first: '$products.name' },
        quantitySold: { $sum: '$products.quantity' },
        revenue: { $sum: '$products.subtotal' }
      }
    },
    { $sort: { quantitySold: -1 } },
    { $limit: 5 }
  ]);

  // Order count grouped by status
  const orderCounts = await Order.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const orderCountsMap = { pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 };
  orderCounts.forEach(item => {
    if (item._id in orderCountsMap) {
      orderCountsMap[item._id] = item.count;
    }
  });

  res.status(200).json({
    success: true,
    data: {
      metrics: {
        totalOrders,
        totalRevenue,
        totalUsers,
        totalProducts
      },
      revenueByPeriod,
      topProducts,
      orderCounts: orderCountsMap
    }
  });
});

module.exports = {
  addProduct,
  updateProduct,
  deleteProduct,
  getBanners,
  addBanner,
  deleteBanner,
  createCategory,
  updateCategory,
  deleteCategory,
  getAllOrders,
  updateOrderStatus,
  getAnalytics
};
