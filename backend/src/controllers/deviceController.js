import Device from '../models/Device.js';
import { AppError } from '../utils/errors.js';
import { ROLES } from '../utils/constants.js';

export const getDevices = async (req, res) => {
  let customerId = req.user._id;

  if (req.query.customerId && req.user.role !== ROLES.CUSTOMER) {
    customerId = req.query.customerId;
  }

  const devices = await Device.find({ customer: customerId }).sort({ createdAt: -1 });
  res.json({ success: true, data: devices });
};

export const getDeviceById = async (req, res) => {
  const device = await Device.findById(req.params.id);
  if (!device) {
    throw new AppError('Device not found', 404);
  }

  if (
    req.user.role === ROLES.CUSTOMER &&
    device.customer.toString() !== req.user._id.toString()
  ) {
    throw new AppError('Access denied', 403);
  }

  res.json({ success: true, data: device });
};

export const createDevice = async (req, res) => {
  let customerId = req.user._id;

  if (req.body.customerId && req.user.role !== ROLES.CUSTOMER) {
    customerId = req.body.customerId;
  }

  const device = await Device.create({
    customer: customerId,
    type: req.body.type,
    brand: req.body.brand,
    model: req.body.model,
    serialNumber: req.body.serialNumber,
    notes: req.body.notes,
  });

  res.status(201).json({ success: true, data: device });
};

export const updateDevice = async (req, res) => {
  const device = await Device.findById(req.params.id);
  if (!device) {
    throw new AppError('Device not found', 404);
  }

  if (
    req.user.role === ROLES.CUSTOMER &&
    device.customer.toString() !== req.user._id.toString()
  ) {
    throw new AppError('Access denied', 403);
  }

  Object.assign(device, {
    type: req.body.type ?? device.type,
    brand: req.body.brand ?? device.brand,
    model: req.body.model ?? device.model,
    serialNumber: req.body.serialNumber ?? device.serialNumber,
    notes: req.body.notes ?? device.notes,
  });
  await device.save();

  res.json({ success: true, data: device });
};

export const deleteDevice = async (req, res) => {
  const device = await Device.findById(req.params.id);
  if (!device) {
    throw new AppError('Device not found', 404);
  }

  if (
    req.user.role === ROLES.CUSTOMER &&
    device.customer.toString() !== req.user._id.toString()
  ) {
    throw new AppError('Access denied', 403);
  }

  await device.deleteOne();
  res.json({ success: true, message: 'Device deleted' });
};
