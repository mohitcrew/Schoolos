import { validationResult } from 'express-validator';

/**
 * Middleware to check express-validator results and return 400 with field errors.
 */
export function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((item) => ({
      field: item.path,
      message: item.msg,
    }));
    return res.status(400).json({
      message: errors[0].message,
      errors,
    });
  }
  next();
}
