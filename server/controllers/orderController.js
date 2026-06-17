const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { ValidationError, NotFoundError, AuthorizationError } = require('../utils/errors');

const createOrder = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId;
  const { shippingAddress, paymentMethod, productRequirements } = req.body;

  // Retrieve user's cart
  const cart = await Cart.findOne({ userId });
  if (!cart || cart.products.length === 0) {
    throw new ValidationError('Your cart is empty. Cannot place an order.');
  }

  // Populate product details in cart
  await cart.populate('products.productId');

  // Validate product existence and stock
  for (const item of cart.products) {
    if (!item.productId) {
      throw new ValidationError('One or more products in your cart are no longer available.');
    }
    const product = item.productId;
    if (product.stock < item.quantity) {
      throw new ValidationError(`Insufficient stock for product: ${product.name}. Available: ${product.stock}`);
    }
  }

  // Calculate order products and subtotal
  const orderProducts = [];
  let totalAmount = 0;

  for (const item of cart.products) {
    const product = item.productId;
    const discountedPrice = product.price - (product.price * product.discount / 100);
    const subtotal = discountedPrice * item.quantity;

    orderProducts.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      discount: product.discount,
      quantity: item.quantity,
      size: item.size,
      subtotal
    });

    totalAmount += subtotal;
  }

  // Simulate Payment Processing failure if street contains 'fail_payment' (Requirements 8.7 / 7.6)
  if (shippingAddress.street && shippingAddress.street.toLowerCase().includes('fail_payment')) {
    throw new ValidationError('Payment processing failed. Please verify payment credentials.');
  }

  // Update product stock (decrementing using updateStock method with negative value)
  for (const item of cart.products) {
    const product = item.productId;
    await product.updateStock(-item.quantity);
  }

  // Create the Order (orderId is auto-generated in pre-save hook)
  const order = new Order({
    userId,
    products: orderProducts,
    shippingAddress,
    paymentMethod,
    paymentStatus: paymentMethod === 'cash_on_delivery' ? 'pending' : 'completed',
    totalAmount,
    status: 'pending',
    productRequirements
  });

  await order.save();

  // Clear user's cart after successful order creation
  await cart.clearCart();

  res.status(201).json({
    success: true,
    message: 'Order placed successfully',
    data: {
      orderId: order.orderId,
      totalAmount: order.totalAmount,
      paymentStatus: order.paymentStatus,
      status: order.status
    }
  });
});

const getOrders = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId;
  const { status, page = 1, limit = 10 } = req.query;

  const query = { userId };
  if (status) {
    query.status = status;
  }

  const pageNumber = parseInt(page, 10) || 1;
  const limitNumber = parseInt(limit, 10) || 10;
  const skip = (pageNumber - 1) * limitNumber;

  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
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

const getOrderById = asyncHandler(async (req, res, next) => {
  const { orderId } = req.params;
  const userId = req.user.userId;
  const isAdmin = req.user.isAdmin;

  const order = await Order.findOne({ orderId });
  if (!order) {
    throw new NotFoundError('Order');
  }

  // Verify ownership or admin privilege
  if (order.userId.toString() !== userId.toString() && !isAdmin) {
    throw new AuthorizationError('You are not authorized to view this order.');
  }

  res.status(200).json({
    success: true,
    data: order
  });
});

module.exports = {
  createOrder,
  getOrders,
  getOrderById
};
