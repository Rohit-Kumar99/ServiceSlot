import { Router } from 'express';
import {
  getTechnicians,
  getTechnicianById,
  createTechnician,
  updateTechnician,
  getMyTechnicianProfile,
  getTechnicianSchedule,
  updateTechnicianSchedule,
  getTechnicianTodaySchedule,
} from '../controllers/technicianController.js';
import { authenticate } from '../middleware/auth.js';
import { isAdmin, isStaff, authorize } from '../middleware/authorize.js';
import { ROLES } from '../utils/constants.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.use(authenticate);

router.get('/me', authorize(ROLES.TECHNICIAN), asyncHandler(getMyTechnicianProfile));
router.get('/me/schedule', authorize(ROLES.TECHNICIAN), asyncHandler(getTechnicianTodaySchedule));
router.get('/', isStaff, asyncHandler(getTechnicians));
router.get('/:id', isStaff, asyncHandler(getTechnicianById));
router.post('/', isAdmin, asyncHandler(createTechnician));
router.put('/:id', isAdmin, asyncHandler(updateTechnician));
router.get('/:id/schedule', isStaff, asyncHandler(getTechnicianSchedule));
router.put('/:id/schedule', isAdmin, asyncHandler(updateTechnicianSchedule));
router.get('/:id/today', isStaff, asyncHandler(getTechnicianTodaySchedule));

export default router;
