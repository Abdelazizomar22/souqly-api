const asyncHandler = require('../middleware/asyncHandler');
const productService = require('../services/productService');

const getProducts = asyncHandler(async (request, response) => {
  const result = await productService.getProducts(request.query);

  response.status(200).json({
    success: true,
    data: result
  });
});

const getProductById = asyncHandler(async (request, response) => {
  const product = await productService.getProductById(request.params.productId);

  response.status(200).json({
    success: true,
    data: { product }
  });
});

const createProduct = asyncHandler(async (request, response) => {
  const product = await productService.createProduct(request.body);

  response.status(201).json({
    success: true,
    message: 'Product created successfully.',
    data: { product }
  });
});

const updateProduct = asyncHandler(async (request, response) => {
  const product = await productService.updateProduct(request.params.productId, request.body);

  response.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    data: { product }
  });
});

const deleteProduct = asyncHandler(async (request, response) => {
  await productService.deleteProduct(request.params.productId);

  response.status(200).json({
    success: true,
    message: 'Product deleted successfully.'
  });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
