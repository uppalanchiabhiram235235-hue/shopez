const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateOrder, handleValidationErrors } = require('../middleware/validator');

router.use(authMiddleware);

router.post('/', validateOrder, handleValidationErrors, orderController.createOrder);
router.get('/', orderController.getOrders);
router.get('/:orderId', orderController.getOrderById);

module.exports = router;
