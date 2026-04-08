const express = require('express');
const { body, param } = require('express-validator');
const cartController = require('../controllers/cartController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.use(protect);

router.get('/', cartController.getCart);
router.delete('/', cartController.clearCart);

router.post(
  '/items',
  [
    body('productId').isMongoId().withMessage('A valid product id is required.'),
    body('quantity').isInt({ min: 1, max: 20 }).withMessage('Quantity must be between 1 and 20.').toInt()
  ],
  validateRequest,
  cartController.addItemToCart
);

router.patch(
  '/items/:productId',
  [
    param('productId').isMongoId().withMessage('A valid product id is required.'),
    body('quantity').isInt({ min: 1, max: 20 }).withMessage('Quantity must be between 1 and 20.').toInt()
  ],
  validateRequest,
  cartController.updateCartItemQuantity
);

router.delete(
  '/items/:productId',
  [param('productId').isMongoId().withMessage('A valid product id is required.')],
  validateRequest,
  cartController.removeCartItem
);

module.exports = router;
