import { body } from 'express-validator';

export const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

export const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const appointmentValidation = [
  body('device').notEmpty().withMessage('Device is required'),
  body('service').notEmpty().withMessage('Service is required'),
  body('technician').notEmpty().withMessage('Technician is required'),
  body('startAt').isISO8601().withMessage('Valid start time is required'),
  body('endAt').isISO8601().withMessage('Valid end time is required'),
];

export const serviceValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('durationMinutes').isInt({ min: 30 }).withMessage('Duration must be at least 30 minutes'),
];

export const deviceValidation = [
  body('type').trim().notEmpty().withMessage('Device type is required'),
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('model').trim().notEmpty().withMessage('Model is required'),
];
