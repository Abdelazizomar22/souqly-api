const Cart = require('../models/Cart');
const Product = require('../models/Product');
const AppError = require('../utils/appError');

const calculateCartSummary = (cart) => {
  const subtotal = cart.items.reduce((total, item) => total + item.quantity * item.unitPrice, 0);

  return {
    ...cart.toObject(),
    subtotal
  };
};

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findOne({ user: userId }).populate('items.product');
  }

  return cart;
};

const getCart = async (userId) => {
  const cart = await getOrCreateCart(userId);
  return calculateCartSummary(cart);
};

const addItemToCart = async (userId, productId, quantity) => {
  const product = await Product.findById(productId);

  if (!product || !product.isPublished) {
    throw new AppError('Product not found.', 404);
  }

  if (product.stock < quantity) {
    throw new AppError('Requested quantity exceeds available stock.', 400);
  }

  const cart = await getOrCreateCart(userId);
  const existingItem = cart.items.find((item) => item.product._id.toString() === productId);

  if (existingItem) {
    const nextQuantity = existingItem.quantity + quantity;

    if (product.stock < nextQuantity) {
      throw new AppError('Requested quantity exceeds available stock.', 400);
    }

    existingItem.quantity = nextQuantity;
    existingItem.unitPrice = product.price;
  } else {
    cart.items.push({
      product: product._id,
      quantity,
      unitPrice: product.price
    });
  }

  await cart.save();

  return getCart(userId);
};

const updateCartItemQuantity = async (userId, productId, quantity) => {
  const cart = await getOrCreateCart(userId);
  const item = cart.items.find((cartItem) => cartItem.product._id.toString() === productId);

  if (!item) {
    throw new AppError('Cart item not found.', 404);
  }

  const product = await Product.findById(productId);

  if (!product || !product.isPublished) {
    throw new AppError('Product not found.', 404);
  }

  if (product.stock < quantity) {
    throw new AppError('Requested quantity exceeds available stock.', 400);
  }

  item.quantity = quantity;
  item.unitPrice = product.price;

  await cart.save();

  return getCart(userId);
};

const removeCartItem = async (userId, productId) => {
  const cart = await getOrCreateCart(userId);

  cart.items = cart.items.filter((item) => item.product._id.toString() !== productId);

  await cart.save();

  return getCart(userId);
};

const clearCart = async (userId) => {
  const cart = await getOrCreateCart(userId);
  cart.items = [];
  await cart.save();
  return calculateCartSummary(cart);
};

module.exports = {
  getCart,
  addItemToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart
};
