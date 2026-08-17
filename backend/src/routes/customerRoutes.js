import { Router } from 'express';
import {
  getCustomers,
  getCustomerById,
  createCustomer,
} from '../controllers/customerController.js';
import { authenticate } from '../middleware/auth.js';
import { isReceptionistOrAdmin } from '../middleware/authorize.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.use(authenticate, isReceptionistOrAdmin);

router.get('/', asyncHandler(getCustomers));
router.get('/:id', asyncHandler(getCustomerById));
router.post('/', asyncHandler(createCustomer));

export default router;
