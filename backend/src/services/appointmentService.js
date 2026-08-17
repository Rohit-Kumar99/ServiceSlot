import Appointment from '../models/Appointment.js';
import Service from '../models/Service.js';
import Device from '../models/Device.js';
import {
  APPOINTMENT_STATUS,
  APPOINTMENT_SOURCE,
  VALID_STATUS_TRANSITIONS,
  ROLES,
} from '../utils/constants.js';
import { verifyTechnicianAvailability } from './availabilityService.js';
import { AppError } from '../utils/errors.js';

export const canTransitionStatus = (currentStatus, newStatus) => {
  const allowed = VALID_STATUS_TRANSITIONS[currentStatus] || [];
  return allowed.includes(newStatus);
};

export const createAppointment = async (data, createdBy) => {
  const { customer, device, service, technician, startAt, endAt, source, notes } = data;

  const serviceDoc = await Service.findById(service);
  if (!serviceDoc || !serviceDoc.isActive) {
    throw new AppError('Service is not available for booking', 400);
  }

  const deviceDoc = await Device.findById(device);
  if (!deviceDoc) {
    throw new AppError('Device not found', 404);
  }
  if (deviceDoc.customer.toString() !== customer.toString()) {
    throw new AppError('Device does not belong to this customer', 403);
  }

  const start = new Date(startAt);
  const end = new Date(endAt);
  const expectedDuration = (end - start) / 60000;

  if (expectedDuration !== serviceDoc.durationMinutes) {
    throw new AppError('Appointment duration does not match service duration', 400);
  }

  if (start >= end) {
    throw new AppError('Invalid appointment time range', 400);
  }

  if (start < new Date()) {
    throw new AppError('Cannot book appointments in the past', 400);
  }

  await verifyTechnicianAvailability(technician, start, end);

  const appointment = await Appointment.create({
    customer,
    device,
    service,
    technician,
    startAt: start,
    endAt: end,
    status: APPOINTMENT_STATUS.BOOKED,
    source: source || APPOINTMENT_SOURCE.ONLINE,
    notes,
    createdBy: createdBy._id,
  });

  return appointment.populate([
    { path: 'customer', select: 'name email phone' },
    { path: 'device' },
    { path: 'service' },
    { path: 'technician', populate: { path: 'user', select: 'name email' } },
  ]);
};

export const updateAppointmentStatus = async (appointmentId, newStatus, user) => {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  if (!canTransitionStatus(appointment.status, newStatus)) {
    throw new AppError(
      `Cannot transition from ${appointment.status} to ${newStatus}`,
      400
    );
  }

  if (user.role === ROLES.CUSTOMER) {
    if (appointment.customer.toString() !== user._id.toString()) {
      throw new AppError('Access denied', 403);
    }
    if (newStatus !== APPOINTMENT_STATUS.CANCELLED) {
      throw new AppError('Customers can only cancel appointments', 403);
    }
    if (![APPOINTMENT_STATUS.BOOKED, APPOINTMENT_STATUS.CONFIRMED].includes(appointment.status)) {
      throw new AppError('This appointment cannot be cancelled', 400);
    }
  }

  appointment.status = newStatus;
  await appointment.save();

  return appointment.populate([
    { path: 'customer', select: 'name email phone' },
    { path: 'device' },
    { path: 'service' },
    { path: 'technician', populate: { path: 'user', select: 'name email' } },
  ]);
};

export const rescheduleAppointment = async (appointmentId, data, user) => {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  if (user.role === ROLES.CUSTOMER) {
    if (appointment.customer.toString() !== user._id.toString()) {
      throw new AppError('Access denied', 403);
    }
    appointment.rescheduleRequested = true;
    appointment.rescheduleNotes = data.notes || '';
    await appointment.save();
    return appointment;
  }

  const { technician, startAt, endAt } = data;
  const start = new Date(startAt);
  const end = new Date(endAt);

  const serviceDoc = await Service.findById(appointment.service);
  const expectedDuration = (end - start) / 60000;
  if (expectedDuration !== serviceDoc.durationMinutes) {
    throw new AppError('Appointment duration does not match service duration', 400);
  }

  await verifyTechnicianAvailability(
    technician || appointment.technician,
    start,
    end,
    appointmentId
  );

  appointment.technician = technician || appointment.technician;
  appointment.startAt = start;
  appointment.endAt = end;
  appointment.rescheduleRequested = false;
  appointment.rescheduleNotes = '';
  if (appointment.status === APPOINTMENT_STATUS.BOOKED) {
    appointment.status = APPOINTMENT_STATUS.CONFIRMED;
  }
  await appointment.save();

  return appointment.populate([
    { path: 'customer', select: 'name email phone' },
    { path: 'device' },
    { path: 'service' },
    { path: 'technician', populate: { path: 'user', select: 'name email' } },
  ]);
};

export const addServiceNotes = async (appointmentId, notes, user) => {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  if (user.role === ROLES.TECHNICIAN) {
    const tech = await import('../models/Technician.js').then((m) =>
      m.default.findOne({ user: user._id })
    );
    if (!tech || appointment.technician.toString() !== tech._id.toString()) {
      throw new AppError('Access denied', 403);
    }
  }

  appointment.serviceNotes = notes;
  await appointment.save();
  return appointment;
};
