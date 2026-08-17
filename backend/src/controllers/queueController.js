import {
  checkInAppointment,
  getTodayQueue,
  callNext,
  startQueueService,
  completeQueueService,
  skipQueueEntry,
  recallQueueEntry,
  getCustomerQueuePosition,
} from '../services/queueService.js';

export const checkIn = async (req, res) => {
  const entry = await checkInAppointment(req.params.appointmentId, req.user);
  res.json({ success: true, data: entry });
};

export const getQueue = async (req, res) => {
  const queue = await getTodayQueue();
  res.json({ success: true, data: queue });
};

export const callNextCustomer = async (req, res) => {
  const entry = await callNext();
  res.json({ success: true, data: entry });
};

export const startService = async (req, res) => {
  const entry = await startQueueService(req.params.id);
  res.json({ success: true, data: entry });
};

export const completeService = async (req, res) => {
  const entry = await completeQueueService(req.params.id);
  res.json({ success: true, data: entry });
};

export const skipEntry = async (req, res) => {
  const entry = await skipQueueEntry(req.params.id);
  res.json({ success: true, data: entry });
};

export const recallEntry = async (req, res) => {
  const entry = await recallQueueEntry(req.params.id);
  res.json({ success: true, data: entry });
};

export const getMyQueuePosition = async (req, res) => {
  const position = await getCustomerQueuePosition(req.user._id);
  res.json({ success: true, data: position });
};
