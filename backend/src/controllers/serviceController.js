import Service from '../models/Service.js';
import { AppError } from '../utils/errors.js';
import { isValidDuration } from '../utils/timeUtils.js';

export const getServices = async (req, res) => {
  const query = {};
  if (req.query.activeOnly === 'true' || req.user?.role === 'customer') {
    query.isActive = true;
  }

  const services = await Service.find(query).sort({ category: 1, name: 1 });
  res.json({ success: true, data: services });
};

export const getServiceById = async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }
  res.json({ success: true, data: service });
};

export const createService = async (req, res) => {
  const { durationMinutes } = req.body;
  if (!isValidDuration(durationMinutes)) {
    throw new AppError('Duration must be a multiple of 30 minutes', 400);
  }

  const service = await Service.create(req.body);
  res.status(201).json({ success: true, data: service });
};

export const updateService = async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  if (req.body.durationMinutes && !isValidDuration(req.body.durationMinutes)) {
    throw new AppError('Duration must be a multiple of 30 minutes', 400);
  }

  Object.assign(service, req.body);
  await service.save();
  res.json({ success: true, data: service });
};

export const deleteService = async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  service.isActive = false;
  await service.save();
  res.json({ success: true, message: 'Service deactivated' });
};
