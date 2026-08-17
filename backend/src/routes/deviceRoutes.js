import { Router } from 'express';
import {
  getDevices,
  getDeviceById,
  createDevice,
  updateDevice,
  deleteDevice,
} from '../controllers/deviceController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { deviceValidation } from '../validators/index.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(getDevices));
router.get('/:id', asyncHandler(getDeviceById));
router.post('/', deviceValidation, validate, asyncHandler(createDevice));
router.put('/:id', asyncHandler(updateDevice));
router.delete('/:id', asyncHandler(deleteDevice));

export default router;
