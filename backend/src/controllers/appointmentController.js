import Appointment from '../models/Appointment.js';
import Technician from '../models/Technician.js';
import QueueEntry from '../models/QueueEntry.js';
import {
  createAppointment,
  updateAppointmentStatus,
  rescheduleAppointment,
  addServiceNotes,
} from '../services/appointmentService.js';
import { AppError } from '../utils/errors.js';
import { ROLES, APPOINTMENT_STATUS } from '../utils/constants.js';
import { startOfDay, endOfDay } from '../utils/timeUtils.js';

const populateOptions = [
  { path: 'customer', select: 'name email phone' },
  { path: 'device' },
  { path: 'service' },
  { path: 'technician', populate: { path: 'user', select: 'name email' } },
  { path: 'createdBy', select: 'name' },
];

export const getAppointments = async (req, res) => {
  const { date, status, technician, service, customer, page = 1, limit = 50 } = req.query;
  const query = {};

  if (req.user.role === ROLES.CUSTOMER) {
    query.customer = req.user._id;
  } else if (req.user.role === ROLES.TECHNICIAN) {
    const tech = await Technician.findOne({ user: req.user._id });
    query.technician = tech._id;
  }

  if (date) {
    query.startAt = { $gte: startOfDay(date), $lte: endOfDay(date) };
  }
  if (status) query.status = status;
  if (technician && req.user.role !== ROLES.TECHNICIAN) query.technician = technician;
  if (service) query.service = service;
  if (customer && req.user.role !== ROLES.CUSTOMER) query.customer = customer;

  const skip = (Number(page) - 1) * Number(limit);
  const [appointments, total] = await Promise.all([
    Appointment.find(query).populate(populateOptions).sort({ startAt: 1 }).skip(skip).limit(Number(limit)),
    Appointment.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: appointments,
    pagination: { page: Number(page), limit: Number(limit), total },
  });
};

export const getAppointmentById = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id).populate(populateOptions);
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  if (
    req.user.role === ROLES.CUSTOMER &&
    appointment.customer._id.toString() !== req.user._id.toString()
  ) {
    throw new AppError('Access denied', 403);
  }

  if (req.user.role === ROLES.TECHNICIAN) {
    const tech = await Technician.findOne({ user: req.user._id });
    if (appointment.technician._id.toString() !== tech._id.toString()) {
      throw new AppError('Access denied', 403);
    }
  }

  res.json({ success: true, data: appointment });
};

export const createAppointmentHandler = async (req, res) => {
  let customerId = req.body.customer;

  if (req.user.role === ROLES.CUSTOMER) {
    customerId = req.user._id;
  }

  const appointment = await createAppointment(
    { ...req.body, customer: customerId },
    req.user
  );

  res.status(201).json({ success: true, data: appointment });
};

export const updateStatus = async (req, res) => {
  const appointment = await updateAppointmentStatus(
    req.params.id,
    req.body.status,
    req.user
  );
  res.json({ success: true, data: appointment });
};

export const reschedule = async (req, res) => {
  const appointment = await rescheduleAppointment(req.params.id, req.body, req.user);
  res.json({ success: true, data: appointment });
};

export const addNotes = async (req, res) => {
  const appointment = await addServiceNotes(req.params.id, req.body.notes, req.user);
  res.json({ success: true, data: appointment });
};

export const getDashboardStats = async (req, res) => {
  const today = startOfDay(new Date());
  const tomorrow = endOfDay(new Date());

  const [
    todayAppointments,
    waitingQueue,
    inServiceQueue,
    completedToday,
    noShows,
    technicians,
  ] = await Promise.all([
    Appointment.find({ startAt: { $gte: today, $lte: tomorrow } })
      .populate(populateOptions)
      .sort({ startAt: 1 }),
    QueueEntry.countDocuments({
      queueDate: { $gte: today, $lte: tomorrow },
      status: 'waiting',
    }),
    QueueEntry.countDocuments({
      queueDate: { $gte: today, $lte: tomorrow },
      status: { $in: ['called', 'in_service'] },
    }),
    Appointment.countDocuments({
      startAt: { $gte: today, $lte: tomorrow },
      status: APPOINTMENT_STATUS.COMPLETED,
    }),
    Appointment.countDocuments({
      startAt: { $gte: today, $lte: tomorrow },
      status: APPOINTMENT_STATUS.NO_SHOW,
    }),
    Technician.find({ isActive: true }).populate('user', 'name'),
  ]);

  const availableTechnicians = technicians.length;

  res.json({
    success: true,
    data: {
      stats: {
        todayAppointments: todayAppointments.length,
        waitingQueue,
        inService: inServiceQueue,
        completedToday,
        noShows,
        availableTechnicians,
      },
      appointments: todayAppointments,
    },
  });
};
