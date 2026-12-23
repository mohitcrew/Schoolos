import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';

/**
 * Verify Bearer JWT and attach user document to req.user.
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const token = authHeader.slice(7).trim();
    const secret = process.env.JWT_SECRET || 'school_os_dev_jwt_secret_change_in_production';
    const payload = jwt.verify(token, secret);

    const user = await User.findById(payload.sub).lean();
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

/**
 * Restrict route access to specified roles.
 * @param {...string} roles
 */
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
    }
    next();
  };
}

/**
 * Write an immutable audit log entry for sensitive operations.
 */
export async function recordAudit(req, action, resourceType, resourceId = '', details = '') {
  try {
    await AuditLog.create({
      actorId: req.user?._id || null,
      actorEmail: req.user?.email || 'PUBLIC',
      actorRole: req.user?.role || 'PUBLIC',
      action,
      resourceType,
      resourceId: String(resourceId || ''),
      details,
    });
  } catch {
    // Audit logging should not crash primary request
  }
}
