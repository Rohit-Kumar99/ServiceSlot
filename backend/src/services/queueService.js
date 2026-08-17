import QueueEntry from '../models/QueueEntry.js';
import Appointment from '../models/Appointment.js';
import {
  QUEUE_STATUS,
  APPOINTMENT_STATUS,
} from '../utils/constants.js';
import { startOfDay, endOfDay } from '../utils/timeUtils.js';
import { AppError } from '../utils/errors.js';

const generateQueueNumber = async (queueDate) => {
  const dayStart = startOfDay(queueDate);
  const dayEnd = endOfDay(queueDate);
  const count = await QueueEntry.countDocuments({
    queueDate: { $gte: dayStart, $lte: dayEnd },
  });
  return `Q-${String(count + 1).padStart(3, '0')}`;
};

export const checkInAppointment = async (appointmentId, user) => {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  if (![APPOINTMENT_STATUS.BOOKED, APPOINTMENT_STATUS.CONFIRMED].includes(appointment.status)) {
    if (appointment.status === APPOINTMENT_STATUS.ARRIVED) {
      throw new AppError('Already checked in', 400);
    }
    throw new AppError('Appointment cannot be checked in', 400);
  }

  appointment.status = APPOINTMENT_STATUS.ARRIVED;
  await appointment.save();

  const queueDate = startOfDay(new Date());
  const existing = await QueueEntry.findOne({ appointment: appointmentId });
  if (existing) {
    return existing.populate({
      path: 'appointment',
      populate: [
        { path: 'customer', select: 'name email phone' },
        { path: 'device' },
        { path: 'service' },
        { path: 'technician', populate: { path: 'user', select: 'name' } },
      ],
    });
  }

  const queueNumber = await generateQueueNumber(queueDate);
  const isWalkIn = appointment.source === 'walk_in';
  const priority = isWalkIn ? 1 : 0;

  const entry = await QueueEntry.create({
    appointment: appointmentId,
    queueNumber,
    status: QUEUE_STATUS.WAITING,
    priority,
    queueDate,
    checkedInAt: new Date(),
  });

  return entry.populate({
    path: 'appointment',
    populate: [
      { path: 'customer', select: 'name email phone' },
      { path: 'device' },
      { path: 'service' },
      { path: 'technician', populate: { path: 'user', select: 'name' } },
    ],
  });
};

export const getTodayQueue = async () => {
  const today = startOfDay(new Date());
  const tomorrow = endOfDay(new Date());

  const entries = await QueueEntry.find({
    queueDate: { $gte: today, $lte: tomorrow },
    status: { $nin: [QUEUE_STATUS.COMPLETED] },
  })
    .populate({
      path: 'appointment',
      populate: [
        { path: 'customer', select: 'name email phone' },
        { path: 'device' },
        { path: 'service' },
        { path: 'technician', populate: { path: 'user', select: 'name' } },
      ],
    })
    .sort({ priority: 1, checkedInAt: 1 });

  return entries;
};

export const callNext = async () => {
  const waiting = await QueueEntry.findOne({
    status: QUEUE_STATUS.WAITING,
    queueDate: { $gte: startOfDay(new Date()), $lte: endOfDay(new Date()) },
  }).sort({ priority: 1, checkedInAt: 1 });

  if (!waiting) {
    throw new AppError('No customers waiting in queue', 404);
  }

  waiting.status = QUEUE_STATUS.CALLED;
  waiting.calledAt = new Date();
  await waiting.save();

  return waiting.populate({
    path: 'appointment',
    populate: [
      { path: 'customer', select: 'name email phone' },
      { path: 'device' },
      { path: 'service' },
      { path: 'technician', populate: { path: 'user', select: 'name' } },
    ],
  });
};

export const startQueueService = async (entryId) => {
  const entry = await QueueEntry.findById(entryId);
  if (!entry) {
    throw new AppError('Queue entry not found', 404);
  }

  entry.status = QUEUE_STATUS.IN_SERVICE;
  entry.startedAt = new Date();
  await entry.save();

  await Appointment.findByIdAndUpdate(entry.appointment, {
    status: APPOINTMENT_STATUS.IN_SERVICE,
  });

  return entry.populate({
    path: 'appointment',
    populate: [
      { path: 'customer', select: 'name email phone' },
      { path: 'device' },
      { path: 'service' },
      { path: 'technician', populate: { path: 'user', select: 'name' } },
    ],
  });
};

export const completeQueueService = async (entryId) => {
  const entry = await QueueEntry.findById(entryId);
  if (!entry) {
    throw new AppError('Queue entry not found', 404);
  }

  entry.status = QUEUE_STATUS.COMPLETED;
  entry.completedAt = new Date();
  await entry.save();

  await Appointment.findByIdAndUpdate(entry.appointment, {
    status: APPOINTMENT_STATUS.COMPLETED,
  });

  return entry.populate({
    path: 'appointment',
    populate: [
      { path: 'customer', select: 'name email phone' },
      { path: 'device' },
      { path: 'service' },
      { path: 'technician', populate: { path: 'user', select: 'name' } },
    ],
  });
};

export const skipQueueEntry = async (entryId) => {
  const entry = await QueueEntry.findById(entryId);
  if (!entry) {
    throw new AppError('Queue entry not found', 404);
  }

  entry.status = QUEUE_STATUS.SKIPPED;
  await entry.save();

  return entry.populate({
    path: 'appointment',
    populate: [
      { path: 'customer', select: 'name email phone' },
      { path: 'device' },
      { path: 'service' },
      { path: 'technician', populate: { path: 'user', select: 'name' } },
    ],
  });
};

export const recallQueueEntry = async (entryId) => {
  const entry = await QueueEntry.findById(entryId);
  if (!entry) {
    throw new AppError('Queue entry not found', 404);
  }

  entry.status = QUEUE_STATUS.CALLED;
  entry.calledAt = new Date();
  await entry.save();

  return entry.populate({
    path: 'appointment',
    populate: [
      { path: 'customer', select: 'name email phone' },
      { path: 'device' },
      { path: 'service' },
      { path: 'technician', populate: { path: 'user', select: 'name' } },
    ],
  });
};

export const getCustomerQueuePosition = async (customerId) => {
  const today = startOfDay(new Date());
  const tomorrow = endOfDay(new Date());

  const customerAppt = await Appointment.findOne({
    customer: customerId,
    status: { $in: [APPOINTMENT_STATUS.ARRIVED, APPOINTMENT_STATUS.IN_SERVICE] },
    startAt: { $gte: today, $lte: tomorrow },
  });

  if (!customerAppt) {
    return null;
  }

  const entry = await QueueEntry.findOne({
    appointment: customerAppt._id,
    status: { $nin: [QUEUE_STATUS.COMPLETED, QUEUE_STATUS.SKIPPED] },
  });

  if (!entry) {
    return null;
  }

  const ahead = await QueueEntry.countDocuments({
    queueDate: { $gte: today, $lte: tomorrow },
    status: { $in: [QUEUE_STATUS.WAITING, QUEUE_STATUS.CALLED] },
    $or: [
      { priority: { $lt: entry.priority } },
      { priority: entry.priority, checkedInAt: { $lt: entry.checkedInAt } },
    ],
  });

  const nowServing = await QueueEntry.findOne({
    queueDate: { $gte: today, $lte: tomorrow },
    status: { $in: [QUEUE_STATUS.CALLED, QUEUE_STATUS.IN_SERVICE] },
  }).sort({ calledAt: 1 });

  return {
    queueNumber: entry.queueNumber,
    status: entry.status,
    position: ahead + 1,
    nowServing: nowServing?.queueNumber || null,
  };
};
