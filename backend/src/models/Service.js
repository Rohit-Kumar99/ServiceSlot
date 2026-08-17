import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    category: { type: String, required: true, trim: true },
    durationMinutes: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
    estimatedPrice: { type: Number, default: null },
  },
  { timestamps: true }
);

serviceSchema.index({ isActive: 1 });

export default mongoose.model('Service', serviceSchema);
