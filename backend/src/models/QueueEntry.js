import mongoose from 'mongoose';
import { QUEUE_STATUS } from '../utils/constants.js';

const queueEntrySchema = new mongoose.Schema(
  {
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
    queueNumber: { type: String, required: true },
    status: {
      type: String,
      enum: Object.values(QUEUE_STATUS),
      default: QUEUE_STATUS.WAITING,
    },
    priority: { type: Number, default: 0 },
    checkedInAt: { type: Date, default: Date.now },
    calledAt: { type: Date },
    startedAt: { type: Date },
    completedAt: { type: Date },
    queueDate: { type: Date, required: true },
  },
  { timestamps: true }
);

queueEntrySchema.index({ queueDate: 1, status: 1 });
queueEntrySchema.index({ appointment: 1 });

export default mongoose.model('QueueEntry', queueEntrySchema);
