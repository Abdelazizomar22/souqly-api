const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

const registerValidationRules = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters.'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('A valid email address is required.')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8, max: 64 })
    .withMessage('Password must be between 8 and 64 characters.')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
    .withMessage('Password must contain uppercase, lowercase, and a number.'),
  body('address.street')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Street is too long.'),
  body('address.city')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('City is too long.'),
  body('address.country')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Country is too long.'),
  body('address.postalCode')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Postal code is too long.')
];

const loginValidationRules = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('A valid email address is required.')
    .normalizeEmail(),
  body('password')
    .isString()
    .notEmpty()
    .withMessage('Password is required.')
];

const refreshTokenValidationRules = [
  body('refreshToken')
    .trim()
    .notEmpty()
    .withMessage('Refresh token is required.')
];

router.post('/register', registerValidationRules, validateRequest, authController.register);
router.post('/login', loginValidationRules, validateRequest, authController.login);
router.post('/refresh-token', refreshTokenValidationRules, validateRequest, authController.refreshToken);
router.post('/logout', refreshTokenValidationRules, validateRequest, authController.logout);
router.get('/me', protect, authController.getMe);

module.exports = router;
