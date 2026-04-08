const express = require('express');
const { body, param, query } = require('express-validator');
const productController = require('../controllers/productController');
const { protect, restrictTo } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

const productBodyValidationRules = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Product name is required.'),
  body('description').trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters.'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number.').toFloat(),
  body('compareAtPrice').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('Compare price must be a positive number.').toFloat(),
  body('category').trim().isLength({ min: 2, max: 80 }).withMessage('Category is required.'),
  body('brand').trim().isLength({ min: 2, max: 80 }).withMessage('Brand is required.'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.').toInt(),
  body('images').optional().isArray({ max: 5 }).withMessage('Images must be an array with up to 5 URLs.'),
  body('images.*').optional().isURL().withMessage('Each image must be a valid URL.'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be true or false.').toBoolean(),
  body('isPublished').optional().isBoolean().withMessage('isPublished must be true or false.').toBoolean()
];

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.').toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50.').toInt(),
    query('minPrice').optional().isFloat({ min: 0 }).withMessage('minPrice must be a positive number.').toFloat(),
    query('maxPrice').optional().isFloat({ min: 0 }).withMessage('maxPrice must be a positive number.').toFloat()
  ],
  validateRequest,
  productController.getProducts
);

router.get(
  '/:productId',
  [param('productId').isMongoId().withMessage('A valid product id is required.')],
  validateRequest,
  productController.getProductById
);

router.post('/', protect, restrictTo('admin'), productBodyValidationRules, validateRequest, productController.createProduct);
router.patch(
  '/:productId',
  protect,
  restrictTo('admin'),
  [param('productId').isMongoId().withMessage('A valid product id is required.'), ...productBodyValidationRules],
  validateRequest,
  productController.updateProduct
);
router.delete(
  '/:productId',
  protect,
  restrictTo('admin'),
  [param('productId').isMongoId().withMessage('A valid product id is required.')],
  validateRequest,
  productController.deleteProduct
);

module.exports = router;
