import User from '../models/User.js';
import { hashPassword, comparePassword, generateToken, sanitizeUser } from '../utils/authUtils.js';
import { AppError } from '../utils/errors.js';
import { ROLES } from '../utils/constants.js';

export const register = async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    phone,
    role: ROLES.CUSTOMER,
  });

  const token = generateToken(user._id);
  res.status(201).json({
    success: true,
    data: { user: sanitizeUser(user), token },
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password', 401);
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken(user._id);
  res.json({
    success: true,
    data: { user: sanitizeUser(user), token },
  });
};

export const getMe = async (req, res) => {
  res.json({ success: true, data: sanitizeUser(req.user) });
};

export const updateProfile = async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone },
    { new: true, runValidators: true }
  ).select('-passwordHash');

  res.json({ success: true, data: user });
};
