import { Router } from 'express';
import { getUsers, createUser, updateUser } from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';
import { isAdmin } from '../middleware/authorize.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.use(authenticate, isAdmin);

router.get('/', asyncHandler(getUsers));
router.post('/', asyncHandler(createUser));
router.put('/:id', asyncHandler(updateUser));

export default router;
