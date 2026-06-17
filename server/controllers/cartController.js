const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { NotFoundError, ValidationError } = require('../utils/errors');

const getCart = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId;

  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = new Cart({ userId, products: [] });
    await cart.save();
  }

  // Populate product details to calculate prices
  await cart.populate('products.productId');

  const totalAmount = await cart.calculateTotal();
  const totalItems = cart.getTotalItems();

  res.status(200).json({
    success: true,
    data: {
      _id: cart._id,
      userId: cart.userId,
      products: cart.products,
      totalItems,
      totalAmount
    }
  });
});

const addToCart = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId;
  const { productId, quantity = 1, size = null } = req.body;

  // Validate product exists in catalog
  const product = await Product.findById(productId);
  if (!product) {
    throw new NotFoundError('Product');
  }

  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = new Cart({ userId, products: [] });
  }

  await cart.addProduct(productId, quantity, size);

  // Return populated cart details
  await cart.populate('products.productId');
  const totalAmount = await cart.calculateTotal();
  const totalItems = cart.getTotalItems();

  res.status(200).json({
    success: true,
    message: 'Product added to cart successfully',
    data: {
      _id: cart._id,
      userId: cart.userId,
      products: cart.products,
      totalItems,
      totalAmount
    }
  });
});

const removeFromCart = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId;
  const { productId } = req.params;
  const { size = null } = req.query;

  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new NotFoundError('Cart');
  }

  // Check if product exists in cart
  const exists = cart.products.some(
    p => p.productId.toString() === productId.toString() && p.size === size
  );
  if (!exists) {
    throw new NotFoundError('Product in cart');
  }

  await cart.removeProduct(productId, size);

  res.status(200).json({
    success: true,
    message: 'Product removed from cart successfully'
  });
});

const updateCartItem = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId;
  const { productId } = req.params;
  const { quantity, size = null } = req.body;

  if (quantity === undefined || quantity < 1) {
    throw new ValidationError('Quantity must be at least 1');
  }

  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new NotFoundError('Cart');
  }

  await cart.updateQuantity(productId, quantity, size);

  // Return updated populated cart details
  await cart.populate('products.productId');
  const totalAmount = await cart.calculateTotal();
  const totalItems = cart.getTotalItems();

  res.status(200).json({
    success: true,
    message: 'Cart updated successfully',
    data: {
      _id: cart._id,
      userId: cart.userId,
      products: cart.products,
      totalItems,
      totalAmount
    }
  });
});

const clearCart = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId;

  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new NotFoundError('Cart');
  }

  await cart.clearCart();

  res.status(200).json({
    success: true,
    message: 'Cart cleared successfully'
  });
});

module.exports = {
  getCart,
  addToCart,
  removeFromCart,
  updateCartItem,
  clearCart
};
