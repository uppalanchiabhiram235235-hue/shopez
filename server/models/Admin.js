const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Define the nested banners subdocument schema
const bannerSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: [true, 'Banner image URL is required']
  },
  title: {
    type: String,
    trim: true
  },
  link: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

// Define the nested categories subdocument schema
const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true
  },
  description: {
    type: String,
    maxlength: [500, 'Category description cannot exceed 500 characters']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

// Define the Admin schema
const adminSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [50, 'Username must not exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long']
  },
  banners: [bannerSchema],
  categories: [categorySchema],
  role: {
    type: String,
    default: 'admin',
    enum: {
      values: ['admin', 'super_admin'],
      message: 'Role must be either admin or super_admin'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create unique index on email field
adminSchema.index({ email: 1 }, { unique: true });

// Create unique index on username field
adminSchema.index({ username: 1 }, { unique: true });

// Create unique sparse index on categories.name
adminSchema.index({ 'categories.name': 1 }, { unique: true, sparse: true });

// Pre-save hook to hash password using bcrypt
adminSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return next();
  }

  try {
    // Generate salt with 10 rounds
    const salt = await bcrypt.genSalt(10);
    // Hash the password with the salt
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save hook to validate banner image format and size
adminSchema.pre('save', function(next) {
  // Validate banner images
  for (const banner of this.banners) {
    const imageUrl = banner.imageUrl;
    
    // Check if imageUrl is valid
    if (!imageUrl) {
      return next(new Error('Banner image URL cannot be empty'));
    }

    // Extract file extension from URL
    const extensionMatch = imageUrl.match(/\.(jpeg|jpg|png|webp)(\?.*)?$/i);
    const isUnsplash = imageUrl.includes('images.unsplash.com');
    
    // Validate image format (JPEG, PNG, or WebP)
    if (!extensionMatch && !isUnsplash) {
      return next(new Error('Banner images must be JPEG, PNG, or WebP format'));
    }

    // Note: Actual file size validation would require downloading/accessing the file
    // which is not practical in a pre-save hook. Size validation should be done
    // before calling save() in the controller/route handler
  }

  next();
});

// Instance method: addBanner - Add a new banner
adminSchema.methods.addBanner = function(imageUrl, title, link) {
  if (!imageUrl) {
    throw new Error('Banner image URL is required');
  }

  // Validate image format
  const extensionMatch = imageUrl.match(/\.(jpeg|jpg|png|webp)(\?.*)?$/i);
  const isUnsplash = imageUrl.includes('images.unsplash.com');
  if (!extensionMatch && !isUnsplash) {
    throw new Error('Banner images must be JPEG, PNG, or WebP format');
  }

  this.banners.push({
    imageUrl,
    title: title || '',
    link: link || '',
    isActive: true,
    uploadedAt: new Date()
  });

  return this.save();
};

// Instance method: removeBanner - Remove a banner
adminSchema.methods.removeBanner = function(bannerId) {
  if (!bannerId) {
    throw new Error('Banner ID is required');
  }

  const bannerIndex = this.banners.findIndex(
    banner => banner._id.toString() === bannerId.toString()
  );

  if (bannerIndex === -1) {
    throw new Error('Banner not found');
  }

  this.banners.splice(bannerIndex, 1);
  return this.save();
};

// Instance method: addCategory - Add a new category
adminSchema.methods.addCategory = function(name, description) {
  if (!name || !name.trim()) {
    throw new Error('Category name is required');
  }

  // Check if category name already exists
  const categoryExists = this.categories.some(
    category => category.name.toLowerCase() === name.trim().toLowerCase()
  );

  if (categoryExists) {
    throw new Error('Category name already exists');
  }

  this.categories.push({
    name: name.trim(),
    description: description || '',
    createdAt: new Date()
  });

  return this.save();
};

// Instance method: updateCategory - Update category details
adminSchema.methods.updateCategory = function(categoryId, updates) {
  if (!categoryId) {
    throw new Error('Category ID is required');
  }

  const category = this.categories.id(categoryId);

  if (!category) {
    throw new Error('Category not found');
  }

  // Update category name if provided
  if (updates.name !== undefined) {
    if (!updates.name || !updates.name.trim()) {
      throw new Error('Category name cannot be empty');
    }

    // Check if new name already exists in other categories
    const nameExists = this.categories.some(
      cat => cat._id.toString() !== categoryId.toString() && 
             cat.name.toLowerCase() === updates.name.trim().toLowerCase()
    );

    if (nameExists) {
      throw new Error('Category name already exists');
    }

    category.name = updates.name.trim();
  }

  // Update category description if provided
  if (updates.description !== undefined) {
    if (updates.description && updates.description.length > 500) {
      throw new Error('Category description cannot exceed 500 characters');
    }
    category.description = updates.description;
  }

  return this.save();
};

// Instance method: removeCategory - Remove a category
adminSchema.methods.removeCategory = function(categoryId) {
  if (!categoryId) {
    throw new Error('Category ID is required');
  }

  const categoryIndex = this.categories.findIndex(
    category => category._id.toString() === categoryId.toString()
  );

  if (categoryIndex === -1) {
    throw new Error('Category not found');
  }

  this.categories.splice(categoryIndex, 1);
  return this.save();
};

// Create and export the Admin model
const Admin = mongoose.model('Admin', adminSchema);

module.exports = Admin;
