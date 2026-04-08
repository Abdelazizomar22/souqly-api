const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const AppError = require('../utils/appError');

const createOrderFromCart = async (userId, shippingAddress) => {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    throw new AppError('Your cart is empty.', 400);
  }

  const orderItems = [];
  let subtotal = 0;

  for (const item of cart.items) {
    if (!item.product || !item.product.isPublished) {
      throw new AppError('One or more products are no longer available.', 400);
    }

    if (item.product.stock < item.quantity) {
      throw new AppError('One or more cart items exceed available stock.', 400);
    }

    orderItems.push({
      product: item.product._id,
      productName: item.product.name,
      quantity: item.quantity,
      unitPrice: item.product.price,
      image: item.product.images[0] || null
    });

    subtotal += item.quantity * item.product.price;
  }

  for (const item of cart.items) {
    item.product.stock -= item.quantity;
    await item.product.save();
  }

  const order = await Order.create({
    user: userId,
    items: orderItems,
    shippingAddress,
    subtotal,
    total: subtotal
  });

  cart.items = [];
  await cart.save();

  return order;
};

const getMyOrders = async (userId) => {
  return Order.find({ user: userId }).sort({ createdAt: -1 });
};

const getMyOrderById = async (userId, orderId) => {
  const order = await Order.findOne({ _id: orderId, user: userId });

  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  return order;
};

const updateOrderStatus = async (orderId, status) => {
  const order = await Order.findByIdAndUpdate(
    orderId,
    { status },
    { new: true, runValidators: true }
  );

  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  return order;
};

module.exports = {
  createOrderFromCart,
  getMyOrders,
  getMyOrderById,
  updateOrderStatus
};
