import { Router } from 'express';
import { getAvailability } from '../controllers/availabilityController.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.get('/', authenticate, asyncHandler(getAvailability));

export default router;
