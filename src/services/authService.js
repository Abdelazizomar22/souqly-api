const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const RefreshToken = require('../models/RefreshToken');
const User = require('../models/User');
const AppError = require('../utils/appError');
const sanitizeUser = require('../utils/sanitizeUser');
const { sendWelcomeEmail } = require('./emailService');
const { createAccessToken, createRefreshToken, hashToken } = require('../utils/tokens');

const createUserSession = async (user) => {
  const accessToken = createAccessToken({ sub: user._id.toString(), role: user.role });
  const refreshToken = createRefreshToken({ sub: user._id.toString() });
  const decodedRefreshToken = jwt.decode(refreshToken);

  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(decodedRefreshToken.exp * 1000)
  });

  return {
    accessToken: accessToken,
    refreshToken: refreshToken,
    user: sanitizeUser(user)
  };
};

const registerUser = async (payload) => {
  const existingUser = await User.findOne({ email: payload.email });

  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const hashedPassword = await bcrypt.hash(payload.password, Number(process.env.BCRYPT_SALT_ROUNDS));
  const usersCount = await User.countDocuments();
  const user = await User.create({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role: usersCount === 0 ? 'admin' : 'customer',
    address: payload.address || {}
  });

  await sendWelcomeEmail(user).catch(() => null);

  return createUserSession(user);
};

const loginUser = async (email, password) => {
  const user = await User.findOne({ email: email }).select('+password');

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }
  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    throw new AppError('Invalid email or password.', 401);
  }

  return createUserSession(user);
};

const refreshUserSession = async (refreshToken) => {
  const decodedToken = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  const tokenHash = hashToken(refreshToken);
  const storedToken = await RefreshToken.findOne({
    user: decodedToken.sub,
    tokenHash: tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() }
  });

  if (!storedToken) {
    throw new AppError('Refresh token is invalid or expired.', 401);
  }

  const user = await User.findById(decodedToken.sub);

  if (!user) {
    throw new AppError('User no longer exists.', 401);
  }

  await storedToken.deleteOne();

  return createUserSession(user);
};

const logoutUser = async (refreshToken) => {
  const tokenHash = hashToken(refreshToken);

  await RefreshToken.findOneAndUpdate(
    { tokenHash: tokenHash, revokedAt: null },
    { revokedAt: new Date() }
  );
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return sanitizeUser(user);
};

module.exports = {
  registerUser,
  loginUser,
  refreshUserSession,
  logoutUser,
  getCurrentUser
};
