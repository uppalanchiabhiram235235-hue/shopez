const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  products: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product ID is required']
    },
    name: {
      type: String,
      required: [true, 'Product name is required']
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price must be non-negative']
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, 'Discount must be non-negative'],
      max: [100, 'Discount cannot exceed 100%']
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1']
    },
    size: {
      type: String,
      default: null
    },
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required'],
      min: [0, 'Subtotal must be non-negative']
    }
  }],
  shippingAddress: {
    street: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    postalCode: {
      type: String,
      required: [true, 'Postal code is required'],
      trim: true
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true
    }
  },
  paymentMethod: {
    type: String,
    required: [true, 'Payment method is required'],
    enum: {
      values: ['credit_card', 'debit_card', 'paypal', 'cash_on_delivery'],
      message: 'Payment method must be one of: credit_card, debit_card, paypal, cash_on_delivery'
    }
  },
  paymentStatus: {
    type: String,
    default: 'pending',
    enum: {
      values: ['pending', 'completed', 'failed', 'refunded'],
      message: 'Payment status must be one of: pending, completed, failed, refunded'
    }
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: [0, 'Total amount must be non-negative']
  },
  status: {
    type: String,
    default: 'pending',
    enum: {
      values: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      message: 'Status must be one of: pending, processing, shipped, delivered, cancelled'
    },
    index: true
  },
  productRequirements: {
    type: String,
    maxlength: [1000, 'Product requirements must not exceed 1000 characters']
  },
  orderId: {
    type: String,
    unique: true,
    required: [true, 'Order ID is required']
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
orderSchema.index({ userId: 1 });
orderSchema.index({ orderId: 1 }, { unique: true });
orderSchema.index({ createdAt: 1 });
orderSchema.index({ status: 1 });

// Pre-validate hook to generate orderId if not present
orderSchema.pre('validate', function(next) {
  if (!this.orderId) {
    this.orderId = this.constructor.generateOrderId();
  }
  next();
});

// Pre-save hook to update updatedAt timestamp
orderSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Pre-save hook to validate products array is not empty
orderSchema.pre('save', function(next) {
  if (!this.products || this.products.length === 0) {
    const error = new Error('Order must contain at least one product');
    return next(error);
  }
  next();
});

// Method to calculate total from products
orderSchema.methods.calculateTotal = function() {
  let total = 0;
  
  for (const product of this.products) {
    // Calculate discounted price for each product
    const discountedPrice = product.price - (product.price * product.discount / 100);
    // Calculate subtotal
    const subtotal = discountedPrice * product.quantity;
    total += subtotal;
  }
  
  return total;
};

// Method to update status with validation
orderSchema.methods.updateStatus = function(newStatus) {
  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  
  if (!validStatuses.includes(newStatus)) {
    throw new Error(`Invalid status: ${newStatus}. Must be one of: ${validStatuses.join(', ')}`);
  }
  
  this.status = newStatus;
  this.updatedAt = Date.now();
  
  return this;
};

// Static method to generate unique order identifier
orderSchema.statics.generateOrderId = function() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  
  // Generate random 5-digit number
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  
  // Format: ORD-YYYYMM-XXXXX
  return `ORD-${year}${month}-${randomNum}`;
};

// Create and export the Order model
const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
