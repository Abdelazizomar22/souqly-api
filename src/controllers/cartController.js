const asyncHandler = require('../middleware/asyncHandler');
const cartService = require('../services/cartService');

const getCart = asyncHandler(async (request, response) => {
  const cart = await cartService.getCart(request.user._id);

  response.status(200).json({
    success: true,
    data: { cart }
  });
});

const addItemToCart = asyncHandler(async (request, response) => {
  const cart = await cartService.addItemToCart(
    request.user._id,
    request.body.productId,
    request.body.quantity
  );

  response.status(200).json({
    success: true,
    message: 'Item added to cart.',
    data: { cart }
  });
});

const updateCartItemQuantity = asyncHandler(async (request, response) => {
  const cart = await cartService.updateCartItemQuantity(
    request.user._id,
    request.params.productId,
    request.body.quantity
  );

  response.status(200).json({
    success: true,
    message: 'Cart item updated.',
    data: { cart }
  });
});

const removeCartItem = asyncHandler(async (request, response) => {
  const cart = await cartService.removeCartItem(request.user._id, request.params.productId);

  response.status(200).json({
    success: true,
    message: 'Item removed from cart.',
    data: { cart }
  });
});

const clearCart = asyncHandler(async (request, response) => {
  const cart = await cartService.clearCart(request.user._id);

  response.status(200).json({
    success: true,
    message: 'Cart cleared.',
    data: { cart }
  });
});

module.exports = {
  getCart,
  addItemToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart
};
