const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateCartItem, handleValidationErrors } = require('../middleware/validator');

router.use(authMiddleware);

router.get('/', cartController.getCart);
router.post('/add', validateCartItem, handleValidationErrors, cartController.addToCart);
router.delete('/remove/:productId', validateCartItem, handleValidationErrors, cartController.removeFromCart);
router.put('/update/:productId', validateCartItem, handleValidationErrors, cartController.updateCartItem);
router.delete('/clear', cartController.clearCart);

module.exports = router;
