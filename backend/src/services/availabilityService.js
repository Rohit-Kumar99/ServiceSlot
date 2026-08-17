import TechnicianSchedule from '../models/TechnicianSchedule.js';
import Appointment from '../models/Appointment.js';
import Technician from '../models/Technician.js';
import Service from '../models/Service.js';
import {
  ACTIVE_APPOINTMENT_STATUSES,
  SLOT_INTERVAL_MINUTES,
} from '../utils/constants.js';
import {
  parseTimeToMinutes,
  minutesToTimeStr,
  getDayOfWeek,
  startOfDay,
  endOfDay,
  appointmentsOverlap,
  isValidDuration,
} from '../utils/timeUtils.js';
import { AppError } from '../utils/errors.js';

export const verifyTechnicianAvailability = async (
  technicianId,
  startAt,
  endAt,
  excludeAppointmentId = null
) => {
  const technician = await Technician.findById(technicianId);
  if (!technician || !technician.isActive) {
    throw new AppError('Technician is not available', 400);
  }

  const dayOfWeek = getDayOfWeek(startAt);
  const schedule = await TechnicianSchedule.findOne({
    technician: technicianId,
    dayOfWeek,
    isWorking: true,
  });

  if (!schedule) {
    throw new AppError('Technician does not work on this day', 400);
  }

  const schedStart = parseTimeToMinutes(schedule.startTime);
  const schedEnd = parseTimeToMinutes(schedule.endTime);
  const apptStart = startAt.getHours() * 60 + startAt.getMinutes();
  const apptEnd = endAt.getHours() * 60 + endAt.getMinutes();

  if (apptStart < schedStart || apptEnd > schedEnd) {
    throw new AppError('Appointment is outside technician working hours', 400);
  }

  const conflicts = await Appointment.findConflicts(
    technicianId,
    startAt,
    endAt,
    excludeAppointmentId
  );

  if (conflicts.length > 0) {
    throw new AppError('That time slot is no longer available', 409);
  }

  return true;
};

export const generateAvailableSlots = async (technicianId, date, serviceId) => {
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    return [];
  }

  if (!isValidDuration(service.durationMinutes)) {
    return [];
  }

  const technician = await Technician.findById(technicianId);
  if (!technician || !technician.isActive) {
    return [];
  }

  const dayOfWeek = getDayOfWeek(date);
  const schedule = await TechnicianSchedule.findOne({
    technician: technicianId,
    dayOfWeek,
    isWorking: true,
  });

  if (!schedule) {
    return [];
  }

  const dayStart = startOfDay(date);
  const dayEnd = endOfDay(date);
  const now = new Date();

  const existingAppointments = await Appointment.find({
    technician: technicianId,
    status: { $in: ACTIVE_APPOINTMENT_STATUSES },
    startAt: { $gte: dayStart, $lte: dayEnd },
  }).sort({ startAt: 1 });

  const schedStartMin = parseTimeToMinutes(schedule.startTime);
  const schedEndMin = parseTimeToMinutes(schedule.endTime);
  const duration = service.durationMinutes;
  const slots = [];

  for (
    let slotStart = schedStartMin;
    slotStart + duration <= schedEndMin;
    slotStart += SLOT_INTERVAL_MINUTES
  ) {
    const slotEnd = slotStart + duration;
    const startTimeStr = minutesToTimeStr(slotStart);
    const endTimeStr = minutesToTimeStr(slotEnd);

    const slotStartDate = new Date(dayStart);
    slotStartDate.setHours(Math.floor(slotStart / 60), slotStart % 60, 0, 0);
    const slotEndDate = new Date(dayStart);
    slotEndDate.setHours(Math.floor(slotEnd / 60), slotEnd % 60, 0, 0);

    if (slotStartDate < now) {
      continue;
    }

    const hasConflict = existingAppointments.some((appt) =>
      appointmentsOverlap(slotStartDate, slotEndDate, appt.startAt, appt.endAt)
    );

    slots.push({
      startTime: startTimeStr,
      endTime: endTimeStr,
      startAt: slotStartDate.toISOString(),
      endAt: slotEndDate.toISOString(),
      available: !hasConflict,
    });
  }

  return slots;
};

export const getAvailabilityForDate = async (date, serviceId, technicianId = null) => {
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    throw new AppError('Service not available', 400);
  }

  let technicians;
  if (technicianId) {
    technicians = await Technician.find({ _id: technicianId, isActive: true }).populate(
      'user',
      'name email'
    );
  } else {
    technicians = await Technician.find({ isActive: true }).populate('user', 'name email');
  }

  const results = await Promise.all(
    technicians.map(async (tech) => {
      const slots = await generateAvailableSlots(tech._id, date, serviceId);
      return {
        technician: {
          _id: tech._id,
          name: tech.user.name,
          specialization: tech.specialization,
        },
        slots,
      };
    })
  );

  return results.filter((r) => r.slots.some((s) => s.available));
};
