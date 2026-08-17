import { getAvailabilityForDate } from '../services/availabilityService.js';

export const getAvailability = async (req, res) => {
  const { date, serviceId, technicianId } = req.query;

  if (!date || !serviceId) {
    return res.status(400).json({
      success: false,
      message: 'date and serviceId are required',
    });
  }

  const availability = await getAvailabilityForDate(date, serviceId, technicianId || null);
  res.json({ success: true, data: availability });
};
