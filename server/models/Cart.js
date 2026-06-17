const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  products: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product ID is required']
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      default: 1
    },
    size: {
      type: String,
      default: null
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create unique index on userId field
cartSchema.index({ userId: 1 }, { unique: true });

// Create index on products.productId field
cartSchema.index({ 'products.productId': 1 });

// Pre-save hook to update the updatedAt timestamp
cartSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to add or update product in cart
cartSchema.methods.addProduct = function(productId, quantity = 1, size = null) {
  // Check if product with same size already exists in cart
  const productIndex = this.products.findIndex(
    item => item.productId.toString() === productId.toString() && item.size === size
  );

  if (productIndex > -1) {
    // Product exists, update quantity
    this.products[productIndex].quantity += quantity;
  } else {
    // Product does not exist, add new product
    this.products.push({
      productId,
      quantity,
      size,
      addedAt: Date.now()
    });
  }

  return this.save();
};

// Method to remove product from cart
cartSchema.methods.removeProduct = function(productId, size = null) {
  // Filter out the product with matching productId and size
  this.products = this.products.filter(
    item => !(item.productId.toString() === productId.toString() && item.size === size)
  );

  return this.save();
};

// Method to update product quantity
cartSchema.methods.updateQuantity = function(productId, quantity, size = null) {
  // Validate quantity
  if (quantity < 1) {
    throw new Error('Quantity must be at least 1');
  }

  // Find the product and size in cart
  const productIndex = this.products.findIndex(
    item => item.productId.toString() === productId.toString() && item.size === size
  );

  if (productIndex === -1) {
    throw new Error('Product not found in cart');
  }

  // Update the quantity
  this.products[productIndex].quantity = quantity;

  return this.save();
};

// Method to empty the cart
cartSchema.methods.clearCart = function() {
  this.products = [];
  return this.save();
};

// Method to get total number of items in cart
cartSchema.methods.getTotalItems = function() {
  return this.products.reduce((total, item) => total + item.quantity, 0);
};

// Method to calculate total cart value
cartSchema.methods.calculateTotal = async function() {
  // Populate product details to get prices
  await this.populate('products.productId');

  let total = 0;

  for (const item of this.products) {
    if (item.productId) {
      const price = item.productId.price || 0;
      const discount = item.productId.discount || 0;
      
      // Calculate discounted price
      const discountedPrice = price - (price * discount / 100);
      
      // Add to total
      total += discountedPrice * item.quantity;
    }
  }

  return total;
};

// Create and export the Cart model
const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;
