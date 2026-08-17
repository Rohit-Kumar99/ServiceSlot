import User from '../models/User.js';
import Device from '../models/Device.js';
import Appointment from '../models/Appointment.js';
import { AppError } from '../utils/errors.js';
import { hashPassword, sanitizeUser } from '../utils/authUtils.js';
import { ROLES } from '../utils/constants.js';

export const getCustomers = async (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;
  const query = { role: ROLES.CUSTOMER };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [customers, total] = await Promise.all([
    User.find(query).select('-passwordHash').sort({ name: 1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: customers,
    pagination: { page: Number(page), limit: Number(limit), total },
  });
};

export const getCustomerById = async (req, res) => {
  const customer = await User.findOne({
    _id: req.params.id,
    role: ROLES.CUSTOMER,
  }).select('-passwordHash');

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  const [devices, appointments] = await Promise.all([
    Device.find({ customer: customer._id }),
    Appointment.find({ customer: customer._id })
      .populate('service device')
      .populate({ path: 'technician', populate: { path: 'user', select: 'name' } })
      .sort({ startAt: -1 })
      .limit(20),
  ]);

  res.json({
    success: true,
    data: { customer, devices, appointments },
  });
};

export const createCustomer = async (req, res) => {
  const { name, email, phone, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await hashPassword(password || 'Customer123!');
  const customer = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    phone,
    role: ROLES.CUSTOMER,
  });

  res.status(201).json({ success: true, data: sanitizeUser(customer) });
};
