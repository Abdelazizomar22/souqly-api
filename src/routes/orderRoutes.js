const express = require('express');
const { body, param } = require('express-validator');
const orderController = require('../controllers/orderController');
const { protect, restrictTo } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.use(protect);

router.get('/', orderController.getMyOrders);
router.get(
  '/:orderId',
  [param('orderId').isMongoId().withMessage('A valid order id is required.')],
  validateRequest,
  orderController.getMyOrderById
);
router.post(
  '/',
  [
    body('shippingAddress.street').trim().isLength({ min: 2, max: 120 }).withMessage('Street is required.'),
    body('shippingAddress.city').trim().isLength({ min: 2, max: 60 }).withMessage('City is required.'),
    body('shippingAddress.country').trim().isLength({ min: 2, max: 60 }).withMessage('Country is required.'),
    body('shippingAddress.postalCode').trim().isLength({ min: 2, max: 20 }).withMessage('Postal code is required.')
  ],
  validateRequest,
  orderController.createOrderFromCart
);
router.patch(
  '/:orderId/status',
  restrictTo('admin'),
  [
    param('orderId').isMongoId().withMessage('A valid order id is required.'),
    body('status')
      .isIn(['pending', 'paid', 'shipped', 'delivered', 'cancelled'])
      .withMessage('Status value is invalid.')
  ],
  validateRequest,
  orderController.updateOrderStatus
);

module.exports = router;
