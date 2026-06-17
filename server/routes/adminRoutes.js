const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { validateProduct, handleValidationErrors } = require('../middleware/validator');

// Public Banners Endpoint
router.get('/banners/public', adminController.getBanners);

router.use(authMiddleware);
router.use(adminMiddleware);

// Products Management
router.post('/products', validateProduct, handleValidationErrors, adminController.addProduct);
router.put('/products/:id', adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

// Banners Management
router.get('/banners', adminController.getBanners);
router.post('/banners', adminController.addBanner);
router.delete('/banners/:id', adminController.deleteBanner);

// Categories Management
router.post('/categories', adminController.createCategory);
router.put('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

// Orders Management
router.get('/orders', adminController.getAllOrders);
router.put('/orders/:orderId/status', adminController.updateOrderStatus);

// Analytics
router.get('/analytics', adminController.getAnalytics);

module.exports = router;
