import Technician from '../models/Technician.js';
import User from '../models/User.js';
import TechnicianSchedule from '../models/TechnicianSchedule.js';
import Appointment from '../models/Appointment.js';
import { AppError } from '../utils/errors.js';
import { hashPassword, sanitizeUser } from '../utils/authUtils.js';
import { ROLES, DAYS_OF_WEEK } from '../utils/constants.js';
import { startOfDay, endOfDay } from '../utils/timeUtils.js';

export const getTechnicians = async (req, res) => {
  const query = {};
  if (req.query.activeOnly === 'true') {
    query.isActive = true;
  }

  const technicians = await Technician.find(query)
    .populate('user', 'name email phone isActive')
    .sort({ createdAt: 1 });

  res.json({ success: true, data: technicians });
};

export const getTechnicianById = async (req, res) => {
  const technician = await Technician.findById(req.params.id).populate(
    'user',
    'name email phone isActive'
  );
  if (!technician) {
    throw new AppError('Technician not found', 404);
  }

  const schedule = await TechnicianSchedule.find({ technician: technician._id });
  res.json({ success: true, data: { technician, schedule } });
};

export const createTechnician = async (req, res) => {
  const { name, email, password, phone, specialization } = req.body;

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
    role: ROLES.TECHNICIAN,
  });

  const technician = await Technician.create({
    user: user._id,
    specialization,
  });

  const defaultSchedule = DAYS_OF_WEEK.map((day) => ({
    technician: technician._id,
    dayOfWeek: day,
    startTime: day === 'sunday' || day === 'wednesday' ? '00:00' : '09:00',
    endTime: day === 'sunday' || day === 'wednesday' ? '00:00' : '17:00',
    isWorking: !(day === 'sunday' || day === 'wednesday'),
  }));

  await TechnicianSchedule.insertMany(defaultSchedule);

  const populated = await Technician.findById(technician._id).populate(
    'user',
    'name email phone'
  );

  res.status(201).json({ success: true, data: populated });
};

export const updateTechnician = async (req, res) => {
  const technician = await Technician.findById(req.params.id);
  if (!technician) {
    throw new AppError('Technician not found', 404);
  }

  if (req.body.specialization !== undefined) {
    technician.specialization = req.body.specialization;
  }
  if (req.body.isActive !== undefined) {
    technician.isActive = req.body.isActive;
  }
  await technician.save();

  if (req.body.name || req.body.phone) {
    await User.findByIdAndUpdate(technician.user, {
      ...(req.body.name && { name: req.body.name }),
      ...(req.body.phone && { phone: req.body.phone }),
    });
  }

  const populated = await Technician.findById(technician._id).populate(
    'user',
    'name email phone isActive'
  );

  res.json({ success: true, data: populated });
};

export const getMyTechnicianProfile = async (req, res) => {
  const technician = await Technician.findOne({ user: req.user._id }).populate(
    'user',
    'name email phone'
  );
  if (!technician) {
    throw new AppError('Technician profile not found', 404);
  }
  res.json({ success: true, data: technician });
};

export const getTechnicianSchedule = async (req, res) => {
  let technicianId = req.params.id;

  if (req.user.role === ROLES.TECHNICIAN) {
    const tech = await Technician.findOne({ user: req.user._id });
    technicianId = tech._id;
  }

  const schedule = await TechnicianSchedule.find({ technician: technicianId }).sort({
    dayOfWeek: 1,
  });
  res.json({ success: true, data: schedule });
};

export const updateTechnicianSchedule = async (req, res) => {
  const { schedule } = req.body;
  const technicianId = req.params.id;

  for (const entry of schedule) {
    await TechnicianSchedule.findOneAndUpdate(
      { technician: technicianId, dayOfWeek: entry.dayOfWeek },
      {
        startTime: entry.startTime,
        endTime: entry.endTime,
        isWorking: entry.isWorking,
      },
      { upsert: true, new: true }
    );
  }

  const updated = await TechnicianSchedule.find({ technician: technicianId });
  res.json({ success: true, data: updated });
};

export const getTechnicianTodaySchedule = async (req, res) => {
  let technicianId = req.params.id;

  if (req.user.role === ROLES.TECHNICIAN) {
    const tech = await Technician.findOne({ user: req.user._id });
    technicianId = tech._id;
  }

  const today = startOfDay(new Date());
  const tomorrow = endOfDay(new Date());

  const appointments = await Appointment.find({
    technician: technicianId,
    startAt: { $gte: today, $lte: tomorrow },
    status: { $nin: ['cancelled'] },
  })
    .populate('customer', 'name phone')
    .populate('device')
    .populate('service')
    .sort({ startAt: 1 });

  res.json({ success: true, data: appointments });
};
