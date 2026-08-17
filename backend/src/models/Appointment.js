import mongoose from 'mongoose';
import {
  APPOINTMENT_STATUS,
  APPOINTMENT_SOURCE,
  ACTIVE_APPOINTMENT_STATUSES,
} from '../utils/constants.js';

const appointmentSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    device: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    technician: { type: mongoose.Schema.Types.ObjectId, ref: 'Technician', required: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    status: {
      type: String,
      enum: Object.values(APPOINTMENT_STATUS),
      default: APPOINTMENT_STATUS.BOOKED,
    },
    source: {
      type: String,
      enum: Object.values(APPOINTMENT_SOURCE),
      default: APPOINTMENT_SOURCE.ONLINE,
    },
    notes: { type: String, trim: true },
    serviceNotes: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rescheduleRequested: { type: Boolean, default: false },
    rescheduleNotes: { type: String, trim: true },
  },
  { timestamps: true }
);

appointmentSchema.index({ technician: 1, startAt: 1, endAt: 1 });
appointmentSchema.index({ customer: 1, startAt: -1 });
appointmentSchema.index({ startAt: 1, status: 1 });

appointmentSchema.statics.findConflicts = function (technicianId, startAt, endAt, excludeId = null) {
  const query = {
    technician: technicianId,
    status: { $in: ACTIVE_APPOINTMENT_STATUSES },
    startAt: { $lt: endAt },
    endAt: { $gt: startAt },
  };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  return this.find(query);
};

export default mongoose.model('Appointment', appointmentSchema);
