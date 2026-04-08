const Product = require('../models/Product');
const AppError = require('../utils/appError');

const buildProductFilters = (query) => {
  const filters = { isPublished: true };

  if (query.category) {
    filters.category = query.category;
  }

  if (query.brand) {
    filters.brand = query.brand;
  }

  if (query.search) {
    filters.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } }
    ];
  }

  if (query.minPrice || query.maxPrice) {
    filters.price = {};

    if (query.minPrice) {
      filters.price.$gte = Number(query.minPrice);
    }

    if (query.maxPrice) {
      filters.price.$lte = Number(query.maxPrice);
    }
  }

  return filters;
};

const getProducts = async (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;
  const filters = buildProductFilters(query);
  const sort = query.sort === 'price_asc' ? { price: 1 } : query.sort === 'price_desc' ? { price: -1 } : { createdAt: -1 };

  const [products, total] = await Promise.all([
    Product.find(filters).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filters)
  ]);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

const getProductById = async (productId) => {
  const product = await Product.findById(productId);

  if (!product || !product.isPublished) {
    throw new AppError('Product not found.', 404);
  }

  return product;
};

const createProduct = async (payload) => {
  return Product.create(payload);
};

const updateProduct = async (productId, payload) => {
  const product = await Product.findByIdAndUpdate(productId, payload, {
    new: true,
    runValidators: true
  });

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  return product;
};

const deleteProduct = async (productId) => {
  const product = await Product.findByIdAndDelete(productId);

  if (!product) {
    throw new AppError('Product not found.', 404);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
