const asyncHandler = require('../middleware/asyncHandler');
const orderService = require('../services/orderService');

const createOrderFromCart = asyncHandler(async (request, response) => {
  const order = await orderService.createOrderFromCart(request.user._id, request.body.shippingAddress);

  response.status(201).json({
    success: true,
    message: 'Order created successfully.',
    data: { order }
  });
});

const getMyOrders = asyncHandler(async (request, response) => {
  const orders = await orderService.getMyOrders(request.user._id);

  response.status(200).json({
    success: true,
    data: { orders }
  });
});

const getMyOrderById = asyncHandler(async (request, response) => {
  const order = await orderService.getMyOrderById(request.user._id, request.params.orderId);

  response.status(200).json({
    success: true,
    data: { order }
  });
});

const updateOrderStatus = asyncHandler(async (request, response) => {
  const order = await orderService.updateOrderStatus(request.params.orderId, request.body.status);

  response.status(200).json({
    success: true,
    message: 'Order status updated successfully.',
    data: { order }
  });
});

module.exports = {
  createOrderFromCart,
  getMyOrders,
  getMyOrderById,
  updateOrderStatus
};
