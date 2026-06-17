const mongoose = require('mongoose');

// Define nested reviews subdocument schema
const reviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required for review']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating must not exceed 5']
  },
  comment: {
    type: String,
    maxlength: [500, 'Comment must not exceed 500 characters'],
    trim: true
  },
  date: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

// Define Product schema
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name must not exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxlength: [2000, 'Product description must not exceed 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price must be non-negative'],
    validate: {
      validator: Number.isFinite,
      message: 'Price must be a valid number'
    }
  },
  discount: {
    type: Number,
    default: 0,
    min: [0, 'Discount must be non-negative'],
    max: [100, 'Discount must not exceed 100']
  },
  category: {
    type: String,
    required: [true, 'Product category is required'],
    trim: true
  },
  image: {
    type: String,
    required: [true, 'Product image is required']
  },
  sizes: {
    type: [String],
    default: []
  },
  reviews: [reviewSchema],
  stock: {
    type: Number,
    default: 0,
    min: [0, 'Stock must be non-negative']
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create text index on name field for search functionality
productSchema.index({ name: 'text' });

// Create index on category field for filtering
productSchema.index({ category: 1 });

// Create index on price field for sorting
productSchema.index({ price: 1 });

// Create compound index on category and price for optimized queries
productSchema.index({ category: 1, price: 1 });

// Virtual property to calculate discounted price
productSchema.virtual('discountedPrice').get(function() {
  return this.price - (this.price * this.discount / 100);
});

// Virtual property to calculate average rating from reviews
productSchema.virtual('averageRating').get(function() {
  if (this.reviews.length === 0) return 0;
  const sum = this.reviews.reduce((acc, review) => acc + review.rating, 0);
  return sum / this.reviews.length;
});

// Configure schema to include virtuals when converting to JSON
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

// Method to add a review to the product
productSchema.methods.addReview = function(userId, rating, comment) {
  // Validate rating
  if (rating < 1 || rating > 5) {
    throw new Error('Rating must be between 1 and 5');
  }

  // Create review object
  const review = {
    userId,
    rating,
    comment: comment || '',
    date: new Date()
  };

  // Add review to reviews array
  this.reviews.push(review);

  // Update the updatedAt timestamp
  this.updatedAt = new Date();

  return this.save();
};

// Method to update product stock
productSchema.methods.updateStock = function(quantity) {
  // Validate quantity
  if (!Number.isInteger(quantity)) {
    throw new Error('Quantity must be an integer');
  }

  // Update stock
  this.stock += quantity;

  // Ensure stock doesn't go negative
  if (this.stock < 0) {
    throw new Error('Insufficient stock');
  }

  // Update the updatedAt timestamp
  this.updatedAt = new Date();

  return this.save();
};

// Pre-save hook to update the updatedAt timestamp
productSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Create and export the Product model
const Product = mongoose.model('Product', productSchema);

module.exports = Product;
