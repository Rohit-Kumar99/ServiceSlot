import { ROLES } from '../utils/constants.js';
import { AppError } from '../utils/errors.js';

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }
    next();
  };
};

export const isStaff = authorize(
  ROLES.RECEPTIONIST,
  ROLES.TECHNICIAN,
  ROLES.ADMIN
);

export const isReceptionistOrAdmin = authorize(ROLES.RECEPTIONIST, ROLES.ADMIN);

export const isAdmin = authorize(ROLES.ADMIN);

export const isCustomer = authorize(ROLES.CUSTOMER);
