import { Router } from 'express';
import {
  getAppointments,
  getAppointmentById,
  createAppointmentHandler,
  updateStatus,
  reschedule,
  addNotes,
  getDashboardStats,
} from '../controllers/appointmentController.js';
import { authenticate } from '../middleware/auth.js';
import { isStaff } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { appointmentValidation } from '../validators/index.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.use(authenticate);

router.get('/dashboard', isStaff, asyncHandler(getDashboardStats));
router.get('/', asyncHandler(getAppointments));
router.get('/:id', asyncHandler(getAppointmentById));
router.post('/', appointmentValidation, validate, asyncHandler(createAppointmentHandler));
router.patch('/:id/status', asyncHandler(updateStatus));
router.patch('/:id/reschedule', asyncHandler(reschedule));
router.patch('/:id/notes', asyncHandler(addNotes));

export default router;
