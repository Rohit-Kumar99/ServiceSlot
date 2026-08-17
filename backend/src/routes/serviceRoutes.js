import { Router } from 'express';
import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from '../controllers/serviceController.js';
import { authenticate } from '../middleware/auth.js';
import { isAdmin } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { serviceValidation } from '../validators/index.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.get('/', authenticate, asyncHandler(getServices));
router.get('/:id', authenticate, asyncHandler(getServiceById));
router.post('/', authenticate, isAdmin, serviceValidation, validate, asyncHandler(createService));
router.put('/:id', authenticate, isAdmin, asyncHandler(updateService));
router.delete('/:id', authenticate, isAdmin, asyncHandler(deleteService));

export default router;
