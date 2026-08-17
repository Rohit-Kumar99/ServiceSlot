import mongoose from 'mongoose';
import { DAYS_OF_WEEK } from '../utils/constants.js';

const scheduleSchema = new mongoose.Schema(
  {
    technician: { type: mongoose.Schema.Types.ObjectId, ref: 'Technician', required: true },
    dayOfWeek: { type: String, enum: DAYS_OF_WEEK, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    isWorking: { type: Boolean, default: true },
  },
  { timestamps: true }
);

scheduleSchema.index({ technician: 1, dayOfWeek: 1 }, { unique: true });

export default mongoose.model('TechnicianSchedule', scheduleSchema);
