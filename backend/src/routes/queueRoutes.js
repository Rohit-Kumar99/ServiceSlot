import { Router } from 'express';
import {
  checkIn,
  getQueue,
  callNextCustomer,
  startService,
  completeService,
  skipEntry,
  recallEntry,
  getMyQueuePosition,
} from '../controllers/queueController.js';
import { authenticate } from '../middleware/auth.js';
import { isReceptionistOrAdmin, isCustomer, authorize } from '../middleware/authorize.js';
import { ROLES } from '../utils/constants.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.use(authenticate);

router.get('/my-position', isCustomer, asyncHandler(getMyQueuePosition));
router.get('/', isReceptionistOrAdmin, asyncHandler(getQueue));
router.post('/call-next', isReceptionistOrAdmin, asyncHandler(callNextCustomer));
router.post('/check-in/:appointmentId', authorize(ROLES.CUSTOMER, ROLES.RECEPTIONIST, ROLES.ADMIN), asyncHandler(checkIn));
router.patch('/:id/start', isReceptionistOrAdmin, asyncHandler(startService));
router.patch('/:id/complete', isReceptionistOrAdmin, asyncHandler(completeService));
router.patch('/:id/skip', isReceptionistOrAdmin, asyncHandler(skipEntry));
router.patch('/:id/recall', isReceptionistOrAdmin, asyncHandler(recallEntry));

export default router;
